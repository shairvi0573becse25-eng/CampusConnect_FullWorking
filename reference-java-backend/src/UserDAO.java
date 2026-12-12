
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

public class UserDAO {

    // Register a new user
    public boolean registerUser(User user) {

        String query = "INSERT INTO users "
                + "(full_name, email, password) "
                + "VALUES (?, ?, ?)";

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(query)) {

            ps.setString(1, user.getFullName());
            ps.setString(2, user.getEmail().trim());
            ps.setString(3, user.getPassword());

            ps.executeUpdate();

            return true;

        } catch (Exception e) {

            System.out.println("Registration error: " + e.getMessage());
            return false;
        }
    }

    // Login an existing user
    public User loginUser(String email, String password) {

        String query = "SELECT * FROM users WHERE email = ?";

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(query)) {

            ps.setString(1, email.trim());

            ResultSet rs = ps.executeQuery();

            if (rs.next()) {

                String savedPassword = rs.getString("password");

                if (savedPassword.equals(password)) {

                    User user = new User(
                            rs.getInt("user_id"),
                            rs.getString("full_name"),
                            rs.getString("email"),
                            rs.getString("password")
                    );

                    return user;

                } else {

                    System.out.println("Password does not match!");
                    return null;
                }

            } else {

                System.out.println("Email not found in database!");
                return null;
            }

        } catch (Exception e) {

            System.out.println("Login error: " + e.getMessage());
            return null;
        }
    }
}
