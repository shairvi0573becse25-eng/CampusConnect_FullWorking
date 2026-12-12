
public class Event {

    private int eventId;
    private String title;
    private String category;
    private String description;
    private String eventDate;
    private String eventTime;
    private String venue;
    private int totalSeats;
    private int registeredCount;

    // Constructor
    public Event(int eventId, String title, String category,
                 String description, String eventDate,
                 String eventTime, String venue,
                 int totalSeats, int registeredCount) {

        this.eventId = eventId;
        this.title = title;
        this.category = category;
        this.description = description;
        this.eventDate = eventDate;
        this.eventTime = eventTime;
        this.venue = venue;
        this.totalSeats = totalSeats;
        this.registeredCount = registeredCount;
    }

    // Getters
    public int getEventId() {
        return eventId;
    }

    public String getTitle() {
        return title;
    }

    public String getCategory() {
        return category;
    }

    public String getDescription() {
        return description;
    }

    public String getEventDate() {
        return eventDate;
    }

    public String getEventTime() {
        return eventTime;
    }

    public String getVenue() {
        return venue;
    }

    public int getTotalSeats() {
        return totalSeats;
    }

    public int getRegisteredCount() {
        return registeredCount;
    }
}
