# 🚀 Getting Started with Conference Booking Platform

This guide will help you get the application running in under 5 minutes!

## ⚡ Quick Start (3 Steps)

### Step 1: Install Go

**Check if Go is already installed:**
```bash
go version
```

If you see a version number, skip to Step 2. Otherwise:

- **macOS:** `brew install go`
- **Windows:** Download from [golang.org/dl](https://golang.org/dl/)
- **Linux:** `sudo apt-get install golang-go` (Ubuntu/Debian)

### Step 2: Download the Project

**Option A: Download ZIP**
1. Download the ZIP file from GitHub
2. Extract it to your desired location
3. Open terminal/command prompt in that folder

**Option B: Clone with Git**
```bash
git clone <repository-url>
cd booking-conf-ticket-app
```

### Step 3: Run the Application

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

### Step 4: Open Your Browser

Visit: **http://localhost:8080**

That's it! 🎉

## 📱 What You'll See

1. **Home Page** - Grid of 4 conferences with availability
2. **Click "Book Tickets"** - Opens booking form for that conference
3. **Fill Form** - Enter your details and number of tickets
4. **Submit** - Get instant confirmation!

## 🎯 Try It Out

1. Book 3 tickets for "Go Conference 2024"
2. Open another browser tab to http://localhost:8080
3. Watch the ticket count update automatically!

## ❓ Common Issues

### "Port 8080 already in use"

**Solution:**
```bash
# macOS/Linux
lsof -ti:8080 | xargs kill -9

# Windows
netstat -ano | findstr :8080
# Then: taskkill /PID <number> /F
```

### "go: command not found"

**Solution:** Install Go from https://golang.org/dl/

### Can't access http://localhost:8080

**Check:**
1. Is the server running? (You should see "Server starting..." message)
2. Try http://127.0.0.1:8080 instead
3. Check if firewall is blocking port 8080

## 🎓 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the [API endpoints](README.md#-api-endpoints)
- Learn how to [customize](README.md#-customization) the application
- Try [deploying](README.md#-deployment) to production

## 💡 Tips

- **Real-time Updates:** The page refreshes every 5 seconds automatically
- **Multiple Conferences:** Each conference has independent ticket pools
- **Thread-Safe:** Multiple users can book simultaneously
- **Validation:** Both client and server validate your input

## 🆘 Need Help?

1. Check the [Troubleshooting](README.md#-troubleshooting) section
2. Review the [API Documentation](README.md#-api-endpoints)
3. Open an issue on GitHub

---

**Enjoy booking! 🎫**