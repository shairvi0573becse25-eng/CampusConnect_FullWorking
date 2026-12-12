
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;

public class EventDAO {

    // Method to get all events from database
    public ArrayList<Event> getAllEvents() {

        ArrayList<Event> events = new ArrayList<>();

        try {
            Connection con = DBConnection.getConnection();

            String query = "SELECT * FROM events";

            PreparedStatement ps = con.prepareStatement(query);

            ResultSet rs = ps.executeQuery();

            while (rs.next()) {

                Event event = new Event(
                    rs.getInt("event_id"),
                    rs.getString("title"),
                    rs.getString("category"),
                    rs.getString("description"),
                    rs.getString("event_date"),
                    rs.getString("event_time"),
                    rs.getString("venue"),
                    rs.getInt("total_seats"),
                    rs.getInt("registered_count")
                );

                events.add(event);
            }

            rs.close();
            ps.close();
            con.close();

        } catch (Exception e) {
            System.out.println("Error fetching events: "
                    + e.getMessage());
        }

        return events;
    }

    // Method to add a new event
    public boolean addEvent(Event event) {

        try {
            Connection con = DBConnection.getConnection();

            String query =
                    "INSERT INTO events "
                    + "(title, category, description, event_date, "
                    + "event_time, venue, total_seats, registered_count) "
                    + "VALUES (?, ?, ?, ?, ?, ?, ?, 0)";

            PreparedStatement ps = con.prepareStatement(query);

            ps.setString(1, event.getTitle());
            ps.setString(2, event.getCategory());
            ps.setString(3, event.getDescription());
            ps.setString(4, event.getEventDate());
            ps.setString(5, event.getEventTime());
            ps.setString(6, event.getVenue());
            ps.setInt(7, event.getTotalSeats());

            int result = ps.executeUpdate();

            ps.close();
            con.close();

            return result > 0;

        } catch (Exception e) {
            System.out.println("Error adding event: "
                    + e.getMessage());

            return false;
        }
    }
}
