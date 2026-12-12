
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;

public class RegistrationDAO {

    // Register a user for an event
    public boolean registerForEvent(int userId, int eventId) {

        String checkQuery =
                "SELECT total_seats, registered_count "
                + "FROM events WHERE event_id = ?";

        String insertQuery =
                "INSERT INTO registrations (user_id, event_id) "
                + "VALUES (?, ?)";

        String updateQuery =
                "UPDATE events SET registered_count = "
                + "registered_count + 1 WHERE event_id = ?";

        try (Connection con = DBConnection.getConnection()) {

            // Check whether event exists and seats are available
            PreparedStatement checkPS =
                    con.prepareStatement(checkQuery);

            checkPS.setInt(1, eventId);

            ResultSet rs = checkPS.executeQuery();

            if (!rs.next()) {
                System.out.println("Event not found!");
                return false;
            }

            int totalSeats = rs.getInt("total_seats");
            int registeredCount = rs.getInt("registered_count");

            if (registeredCount >= totalSeats) {
                System.out.println("Sorry, no seats available!");
                return false;
            }

            // Add registration
            PreparedStatement insertPS =
                    con.prepareStatement(insertQuery);

            insertPS.setInt(1, userId);
            insertPS.setInt(2, eventId);

            insertPS.executeUpdate();

            // Update registered seats
            PreparedStatement updatePS =
                    con.prepareStatement(updateQuery);

            updatePS.setInt(1, eventId);

            updatePS.executeUpdate();

            return true;

        } catch (Exception e) {

            System.out.println(
                    "Registration error: " + e.getMessage());

            return false;
        }
    }

    // Get all events registered by a particular user
    public ArrayList<Event> getMyRegistrations(int userId) {

        ArrayList<Event> events = new ArrayList<>();

        String query =
                "SELECT e.* FROM events e "
                + "JOIN registrations r "
                + "ON e.event_id = r.event_id "
                + "WHERE r.user_id = ?";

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
                    "Error viewing registrations: " + e.getMessage());
        }

        return events;
    }
}
