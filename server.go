package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strings"
	"sync"
	"time"
)

const ticketsPerConference = 50

type Conference struct {
	ID               string     `json:"id"`
	Name             string     `json:"name"`
	Description      string     `json:"description"`
	Date             string     `json:"date"`
	Location         string     `json:"location"`
	TotalTickets     int        `json:"totalTickets"`
	RemainingTickets uint       `json:"remainingTickets"`
	Bookings         []UserData `json:"bookings"`
	mutex            sync.RWMutex
}

type UserData struct {
	FirstName       string `json:"firstName"`
	LastName        string `json:"lastName"`
	Email           string `json:"email"`
	NumberOfTickets uint   `json:"numberOfTickets"`
	BookingTime     string `json:"bookingTime"`
}

type BookingRequest struct {
	ConferenceID string `json:"conferenceId"`
	FirstName    string `json:"firstName"`
	LastName     string `json:"lastName"`
	Email        string `json:"email"`
	Tickets      uint   `json:"tickets"`
}

type BookingResponse struct {
	Success          bool     `json:"success"`
	Message          string   `json:"message"`
	RemainingTickets uint     `json:"remainingTickets"`
	Errors           []string `json:"errors,omitempty"`
}

type ConferenceListResponse struct {
	Conferences []ConferenceSummary `json:"conferences"`
}

type ConferenceSummary struct {
	ID               string `json:"id"`
	Name             string `json:"name"`
	Description      string `json:"description"`
	Date             string `json:"date"`
	Location         string `json:"location"`
	TotalTickets     int    `json:"totalTickets"`
	RemainingTickets uint   `json:"remainingTickets"`
	BookedTickets    int    `json:"bookedTickets"`
}

var conferences map[string]*Conference
var wg = sync.WaitGroup{}

func init() {
	conferences = make(map[string]*Conference)
	
	// Initialize 4 conferences
	conferences["go-conf"] = &Conference{
		ID:               "go-conf",
		Name:             "Go Conference 2024",
		Description:      "Annual conference for Go programming language enthusiasts",
		Date:             "June 15-17, 2024",
		Location:         "San Francisco, CA",
		TotalTickets:     ticketsPerConference,
		RemainingTickets: ticketsPerConference,
		Bookings:         make([]UserData, 0),
	}
	
	conferences["ai-2026"] = &Conference{
		ID:               "ai-2026",
		Name:             "AI 2026 Conference",
		Description:      "Exploring the future of Artificial Intelligence and Machine Learning",
		Date:             "August 20-22, 2024",
		Location:         "Boston, MA",
		TotalTickets:     ticketsPerConference,
		RemainingTickets: ticketsPerConference,
		Bookings:         make([]UserData, 0),
	}
	
	conferences["data-ai"] = &Conference{
		ID:               "data-ai",
		Name:             "Data and AI Conference",
		Description:      "Bridging data science and artificial intelligence for business innovation",
		Date:             "September 10-12, 2024",
		Location:         "New York, NY",
		TotalTickets:     ticketsPerConference,
		RemainingTickets: ticketsPerConference,
		Bookings:         make([]UserData, 0),
	}
	
	conferences["bioeng"] = &Conference{
		ID:               "bioeng",
		Name:             "Bioengineering Conference",
		Description:      "Advances in bioengineering, biotechnology, and medical innovations",
		Date:             "October 5-7, 2024",
		Location:         "Seattle, WA",
		TotalTickets:     ticketsPerConference,
		RemainingTickets: ticketsPerConference,
		Bookings:         make([]UserData, 0),
	}
}

func main() {
	// Serve static files
	fs := http.FileServer(http.Dir("./static"))
	http.Handle("/", fs)

	// API endpoints
	http.HandleFunc("/api/conferences", handleConferenceList)
	http.HandleFunc("/api/conference/", handleConferenceDetail)
	http.HandleFunc("/api/book", handleBooking)

	port := ":8080"
	fmt.Printf("🚀 Multi-Conference Booking Server starting on http://localhost%s\n", port)
	fmt.Printf("📊 Total Conferences: %d\n", len(conferences))
	fmt.Printf("🎫 Tickets per conference: %d\n", ticketsPerConference)
	fmt.Println("Press Ctrl+C to stop the server")

	log.Fatal(http.ListenAndServe(port, nil))
}

func handleConferenceList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	summaries := make([]ConferenceSummary, 0, len(conferences))
	for _, conf := range conferences {
		conf.mutex.RLock()
		summaries = append(summaries, ConferenceSummary{
			ID:               conf.ID,
			Name:             conf.Name,
			Description:      conf.Description,
			Date:             conf.Date,
			Location:         conf.Location,
			TotalTickets:     conf.TotalTickets,
			RemainingTickets: conf.RemainingTickets,
			BookedTickets:    conf.TotalTickets - int(conf.RemainingTickets),
		})
		conf.mutex.RUnlock()
	}

	response := ConferenceListResponse{
		Conferences: summaries,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func handleConferenceDetail(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Extract conference ID from URL path
	path := strings.TrimPrefix(r.URL.Path, "/api/conference/")
	confID := strings.TrimSpace(path)

	conf, exists := conferences[confID]
	if !exists {
		http.Error(w, "Conference not found", http.StatusNotFound)
		return
	}

	conf.mutex.RLock()
	defer conf.mutex.RUnlock()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(conf)
}

func handleBooking(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req BookingRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, "Invalid request format", http.StatusBadRequest)
		return
	}

	// Get conference
	conf, exists := conferences[req.ConferenceID]
	if !exists {
		sendErrorResponse(w, "Conference not found", http.StatusNotFound)
		return
	}

	// Validate input
	errors := validateBookingRequest(req, conf)
	if len(errors) > 0 {
		response := BookingResponse{
			Success:          false,
			Message:          "Validation failed",
			RemainingTickets: conf.RemainingTickets,
			Errors:           errors,
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(response)
		return
	}

	// Book tickets
	conf.mutex.Lock()
	conf.RemainingTickets -= req.Tickets
	userData := UserData{
		FirstName:       req.FirstName,
		LastName:        req.LastName,
		Email:           req.Email,
		NumberOfTickets: req.Tickets,
		BookingTime:     time.Now().Format("2006-01-02 15:04:05"),
	}
	conf.Bookings = append(conf.Bookings, userData)
	currentRemaining := conf.RemainingTickets
	conf.mutex.Unlock()

	// Send ticket asynchronously
	wg.Add(1)
	go sendTicket(req.Tickets, req.FirstName, req.LastName, req.Email, conf.Name)

	response := BookingResponse{
		Success:          true,
		Message:          fmt.Sprintf("Successfully booked %d ticket(s) for %s %s at %s", req.Tickets, req.FirstName, req.LastName, conf.Name),
		RemainingTickets: currentRemaining,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func validateBookingRequest(req BookingRequest, conf *Conference) []string {
	var errors []string

	if len(req.FirstName) < 2 {
		errors = append(errors, "First name must be at least 2 characters")
	}
	if len(req.LastName) < 2 {
		errors = append(errors, "Last name must be at least 2 characters")
	}
	if !contains(req.Email, "@") {
		errors = append(errors, "Email must contain @ symbol")
	}
	if req.Tickets == 0 {
		errors = append(errors, "Number of tickets must be greater than 0")
	}
	
	conf.mutex.RLock()
	remaining := conf.RemainingTickets
	conf.mutex.RUnlock()
	
	if req.Tickets > remaining {
		errors = append(errors, fmt.Sprintf("Only %d tickets remaining", remaining))
	}

	return errors
}

func contains(s, substr string) bool {
	for i := 0; i < len(s); i++ {
		if i+len(substr) <= len(s) && s[i:i+len(substr)] == substr {
			return true
		}
	}
	return false
}

func sendTicket(userTickets uint, firstName string, lastName string, email string, conferenceName string) {
	defer wg.Done()
	time.Sleep(5 * time.Second)
	ticket := fmt.Sprintf("%d ticket(s) for %s %s at %s", userTickets, firstName, lastName, conferenceName)
	log.Printf("📧 Sending ticket: %s to email: %s\n", ticket, email)
}

func sendErrorResponse(w http.ResponseWriter, message string, statusCode int) {
	response := BookingResponse{
		Success: false,
		Message: message,
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	json.NewEncoder(w).Encode(response)
}

// Made with Bob
