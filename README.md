# 🎯 Conference Booking Platform

A modern, full-stack web application for booking conference tickets. Built with Go backend and vanilla JavaScript frontend, featuring a beautiful responsive UI and real-time updates.

![Go Version](https://img.shields.io/badge/Go-1.17+-00ADD8?style=flat&logo=go)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)

## ✨ Features

- 🎪 **Multiple Conferences** - Support for multiple concurrent conferences
- 🎫 **Real-time Availability** - Live ticket availability updates every 5 seconds
- ✅ **Form Validation** - Client and server-side validation
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- 🔄 **Concurrent Processing** - Thread-safe booking with goroutines
- 🎨 **Modern UI** - Beautiful gradient design with smooth animations
- 🚀 **REST API** - Clean JSON API for all operations

## 📋 Available Conferences

1. **Go Conference 2024** - San Francisco, CA (June 15-17, 2024)
2. **AI 2026 Conference** - Boston, MA (August 20-22, 2024)
3. **Data and AI Conference** - New York, NY (September 10-12, 2024)
4. **Bioengineering Conference** - Seattle, WA (October 5-7, 2024)

Each conference has **50 tickets** available.

## 🚀 Quick Start

### Prerequisites

- **Go 1.17 or higher** - [Download Go](https://golang.org/dl/)
- A modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Download the project:**
   ```bash
   # Option 1: Clone with Git
   git clone <your-repo-url>
   cd booking-conf-ticket-app

   # Option 2: Download ZIP
   # Download and extract the ZIP file, then navigate to the folder
   ```

2. **Run the application:**

   **On macOS/Linux:**
   ```bash
   ./start.sh
   ```

   **On Windows:**
   ```cmd
   start.bat
   ```

   **Or manually:**
   ```bash
   go run server.go
   ```

3. **Open your browser:**
   ```
   http://localhost:8080
   ```

That's it! 🎉

## 📖 Usage Guide

### Booking Tickets

1. **Browse Conferences** - Visit the homepage to see all available conferences
2. **Select Conference** - Click "Book Tickets" on your desired conference
3. **Fill Details** - Enter your name, email, and number of tickets
4. **Submit** - Click "Book Tickets" to complete your booking
5. **Confirmation** - Receive instant confirmation with remaining ticket count

### Real-time Updates

- The application automatically refreshes every 5 seconds
- See live updates of ticket availability
- View recent bookings from other users

## 🏗️ Project Structure

```
booking-conf-ticket-app/
├── server.go              # Main Go server with REST API
├── go.mod                 # Go module definition
├── start.sh              # Quick start script (Unix)
├── start.bat             # Quick start script (Windows)
├── README.md             # This file
├── .gitignore            # Git ignore rules
├── static/               # Frontend files
│   ├── index.html        # Conference listing page
│   ├── booking.html      # Individual booking page
│   ├── styles.css        # CSS styling
│   ├── conferences.js    # Conference list logic
│   └── booking.js        # Booking form logic
├── main.go               # Original CLI version
├── helper.go             # Validation helpers
└── chapters/             # Tutorial files (optional)
```

## 🔌 API Endpoints

### GET `/api/conferences`
List all available conferences with current availability.

**Response:**
```json
{
  "conferences": [
    {
      "id": "go-conf",
      "name": "Go Conference 2024",
      "description": "Annual conference for Go programming language enthusiasts",
      "date": "June 15-17, 2024",
      "location": "San Francisco, CA",
      "totalTickets": 50,
      "remainingTickets": 47,
      "bookedTickets": 3
    }
  ]
}
```

### GET `/api/conference/{id}`
Get detailed information about a specific conference including all bookings.

**Response:**
```json
{
  "id": "go-conf",
  "name": "Go Conference 2024",
  "totalTickets": 50,
  "remainingTickets": 47,
  "bookings": [
    {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "numberOfTickets": 3,
      "bookingTime": "2024-05-20 15:30:45"
    }
  ]
}
```

### POST `/api/book`
Book tickets for a conference.

**Request:**
```json
{
  "conferenceId": "go-conf",
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "tickets": 2
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Successfully booked 2 ticket(s) for Jane Smith at Go Conference 2024",
  "remainingTickets": 45
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "remainingTickets": 47,
  "errors": [
    "First name must be at least 2 characters",
    "Email must contain @ symbol"
  ]
}
```

## 🧪 Testing

### Manual Testing

1. **Test Conference Listing:**
   - Visit http://localhost:8080
   - Verify all 4 conferences are displayed
   - Check ticket availability is shown correctly

2. **Test Booking Flow:**
   - Click "Book Tickets" on any conference
   - Fill in valid information
   - Submit and verify success message
   - Check remaining tickets decreased

3. **Test Validation:**
   - Try booking with invalid data (short names, no @, 0 tickets)
   - Verify appropriate error messages appear

4. **Test Real-time Updates:**
   - Open the app in two browser windows
   - Book tickets in one window
   - Verify the other window updates within 5 seconds

### API Testing with curl

```bash
# List all conferences
curl http://localhost:8080/api/conferences

# Get specific conference
curl http://localhost:8080/api/conference/go-conf

# Book tickets
curl -X POST http://localhost:8080/api/book \
  -H "Content-Type: application/json" \
  -d '{
    "conferenceId": "go-conf",
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "tickets": 3
  }'
```

## ⚙️ Configuration

You can customize the application by editing [`server.go`](server.go:12-14):

```go
const ticketsPerConference = 50  // Tickets per conference

// Modify conference details in the init() function
conferences["go-conf"] = &Conference{
    ID:               "go-conf",
    Name:             "Go Conference 2024",
    Description:      "Your description here",
    Date:             "Your date here",
    Location:         "Your location here",
    TotalTickets:     ticketsPerConference,
    RemainingTickets: ticketsPerConference,
    Bookings:         make([]UserData, 0),
}
```

To change the server port, modify line 130:
```go
port := ":8080"  // Change to your desired port
```

## 🐛 Troubleshooting

### Port Already in Use

**Error:** `listen tcp :8080: bind: address already in use`

**Solution:**
```bash
# macOS/Linux
lsof -ti:8080 | xargs kill -9

# Windows
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### Go Not Found

**Error:** `go: command not found`

**Solution:** Install Go from https://golang.org/dl/

### Static Files Not Loading

**Solution:** Ensure the `static/` directory exists in the same location as `server.go`

## 🌐 Deployment

### Local Development
Already covered in Quick Start above.

### Build Binary

```bash
# Build for current platform
go build -o booking-server server.go

# Run the binary
./booking-server
```

### Cross-Platform Build

```bash
# Build for Linux
GOOS=linux GOARCH=amd64 go build -o booking-server-linux server.go

# Build for Windows
GOOS=windows GOARCH=amd64 go build -o booking-server.exe server.go

# Build for macOS
GOOS=darwin GOARCH=amd64 go build -o booking-server-mac server.go
```

### Docker Deployment

Create a `Dockerfile`:
```dockerfile
FROM golang:1.17-alpine AS builder
WORKDIR /app
COPY . .
RUN go build -o server server.go

FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/server .
COPY static ./static
EXPOSE 8080
CMD ["./server"]
```

Build and run:
```bash
docker build -t booking-app .
docker run -p 8080:8080 booking-app
```

## 🎨 Customization

### Adding New Conferences

Edit [`server.go`](server.go:68-120) in the `init()` function:

```go
conferences["your-id"] = &Conference{
    ID:               "your-id",
    Name:             "Your Conference Name",
    Description:      "Conference description",
    Date:             "Conference dates",
    Location:         "Conference location",
    TotalTickets:     ticketsPerConference,
    RemainingTickets: ticketsPerConference,
    Bookings:         make([]UserData, 0),
}
```

### Changing Theme Colors

Edit [`static/styles.css`](static/styles.css:9):
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

## 📚 Learning Resources

This project demonstrates:
- Go web servers with `net/http`
- RESTful API design
- JSON encoding/decoding
- Goroutines and concurrency
- Mutex for thread-safe operations
- Modern frontend development
- Form validation
- Responsive design

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with Go and ❤️
- Inspired by real-world conference booking systems
- Educational project for learning Go web development

## 📞 Support

If you encounter any issues or have questions:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review the [API documentation](#-api-endpoints)
3. Open an issue on GitHub

---

**Happy Booking! 🎉**

Made with Go 🐹 | [Learn Go](https://golang.org)