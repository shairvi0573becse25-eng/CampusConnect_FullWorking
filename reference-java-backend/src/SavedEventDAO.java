
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;

public class SavedEventDAO {

    // Save an event for a user
    public boolean saveEvent(int userId, int eventId) {

        String query =
                "INSERT INTO saved_events (user_id, event_id) "
                + "VALUES (?, ?)";

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(query)) {

            ps.setInt(1, userId);
            ps.setInt(2, eventId);

            ps.executeUpdate();

            return true;

        } catch (Exception e) {

            System.out.println(
                    "Error saving event: " + e.getMessage());

            return false;
        }
    }

    // Get all saved events of a user
    public ArrayList<Event> getSavedEvents(int userId) {

        ArrayList<Event> events = new ArrayList<>();

        String query =
                "SELECT e.* FROM events e "
                + "JOIN saved_events s "
                + "ON e.event_id = s.event_id "
                + "WHERE s.user_id = ?";

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(query)) {

            ps.setInt(1, userId);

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

        } catch (Exception e) {

            System.out.println(
                    "Error viewing saved events: " + e.getMessage());
        }

        return events;
    }
}
