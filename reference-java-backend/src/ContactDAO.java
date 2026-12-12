
import java.sql.Connection;
import java.sql.PreparedStatement;

public class ContactDAO {

    public boolean submitMessage(
            String name,
            String email,
            String subject,
            String message) {

        String query =
                "INSERT INTO contact_messages "
                + "(name, email, subject, message) "
                + "VALUES (?, ?, ?, ?)";

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(query)) {

            ps.setString(1, name);
            ps.setString(2, email);
            ps.setString(3, subject);
            ps.setString(4, message);

            ps.executeUpdate();

            return true;

        } catch (Exception e) {

            System.out.println(
                    "Error submitting message: " + e.getMessage());

            return false;
        }
    }
}
