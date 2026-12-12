
import java.util.Scanner;
import java.util.ArrayList;

public class Main {

    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);

        UserDAO userDAO = new UserDAO();
        EventDAO eventDAO = new EventDAO();
        RegistrationDAO registrationDAO = new RegistrationDAO();
        SavedEventDAO savedEventDAO = new SavedEventDAO();
        ContactDAO contactDAO = new ContactDAO();

        User loggedInUser = null;

        while (true) {

            System.out.println("\n===== CAMPUS EVENTS PLANNER =====");
            System.out.println("1. Register");
            System.out.println("2. Login");
            System.out.println("3. View All Events");
            System.out.println("4. Add Event");
            System.out.println("5. Register for an Event");
            System.out.println("6. View My Registrations");
            System.out.println("7. Save an Event");
            System.out.println("8. View Saved Events");
            System.out.println("9. Contact Us");
            System.out.println("10. Exit");

            System.out.print("Enter your choice: ");
            int choice = sc.nextInt();
            sc.nextLine();

            // Register
            if (choice == 1) {

                System.out.print("Enter your name: ");
                String name = sc.nextLine();

                System.out.print("Enter your email: ");
                String email = sc.nextLine();

                System.out.print("Enter your password: ");
                String password = sc.nextLine();

                User user = new User(0, name, email, password);

                boolean result = userDAO.registerUser(user);

                if (result) {
                    System.out.println("Registration successful!");
                } else {
                    System.out.println("Registration failed!");
                }
            }

            // Login
            else if (choice == 2) {

                System.out.print("Enter your email: ");
                String email = sc.nextLine();

                System.out.print("Enter your password: ");
                String password = sc.nextLine();

                User user = userDAO.loginUser(email, password);

                if (user != null) {

                    loggedInUser = user;

                    System.out.println("Welcome, "
                            + user.getFullName() + "!");

                } else {
                    System.out.println("Invalid email or password!");
                }
            }

            // View All Events
            else if (choice == 3) {

                System.out.println("\n===== ALL EVENTS =====");

                ArrayList<Event> events = eventDAO.getAllEvents();

                if (events.isEmpty()) {

                    System.out.println("No events available.");

                } else {

                    for (Event event : events) {

                        System.out.println("Event ID: "
                                + event.getEventId());

                        System.out.println("Title: "
                                + event.getTitle());

                        System.out.println("Category: "
                                + event.getCategory());

                        System.out.println("Description: "
                                + event.getDescription());

                        System.out.println("Date: "
                                + event.getEventDate());

                        System.out.println("Time: "
                                + event.getEventTime());

                        System.out.println("Venue: "
                                + event.getVenue());

                        System.out.println("Total Seats: "
                                + event.getTotalSeats());

                        System.out.println("Available Seats: "
                                + (event.getTotalSeats()
                                - event.getRegisteredCount()));

                        System.out.println("-------------------------");
                    }
                }
            }

            // Add Event
            else if (choice == 4) {

                if (loggedInUser == null) {

                    System.out.println("Please login first!");

                } else {

                    System.out.print("Enter event title: ");
                    String title = sc.nextLine();

                    System.out.print("Enter event category: ");
                    String category = sc.nextLine();

                    System.out.print("Enter event description: ");
                    String description = sc.nextLine();

                    System.out.print("Enter event date (YYYY-MM-DD): ");
                    String eventDate = sc.nextLine();

                    System.out.print("Enter event time (HH:MM:SS): ");
                    String eventTime = sc.nextLine();

                    System.out.print("Enter event venue: ");
                    String venue = sc.nextLine();

                    System.out.print("Enter total seats: ");
                    int totalSeats = sc.nextInt();
                    sc.nextLine();

                    Event event = new Event(
                            0,
                            title,
                            category,
                            description,
                            eventDate,
                            eventTime,
                            venue,
                            totalSeats,
                            0
                    );

                    boolean result = eventDAO.addEvent(event);

                    if (result) {

                        System.out.println("Event added successfully!");

                    } else {

                        System.out.println("Failed to add event.");
                    }
                }
            }

            // Register for an Event
            else if (choice == 5) {

                if (loggedInUser == null) {

                    System.out.println("Please login first!");

                } else {

                    System.out.print("Enter Event ID: ");
                    int eventId = sc.nextInt();
                    sc.nextLine();

                    boolean result =
                            registrationDAO.registerForEvent(
                                    loggedInUser.getUserId(),
                                    eventId
                            );

                    if (result) {

                        System.out.println(
                                "You have registered for the event successfully!");

                    } else {

                        System.out.println(
                                "Registration failed. Check event ID or available seats.");
                    }
                }
            }

            // View My Registrations
           
            else if (choice == 6) {

    if (loggedInUser == null) {

        System.out.println("Please login first!");

    } else {

        System.out.println("\n===== MY REGISTRATIONS =====");

        ArrayList<Event> events =
                registrationDAO.getMyRegistrations(
                        loggedInUser.getUserId());

        if (events.isEmpty()) {

            System.out.println(
                    "You have not registered for any events yet.");

        } else {

            for (Event event : events) {

                System.out.println("Event ID: "
                        + event.getEventId());

                System.out.println("Title: "
                        + event.getTitle());

                System.out.println("Category: "
                        + event.getCategory());

                System.out.println("Date: "
                        + event.getEventDate());

                System.out.println("Time: "
                        + event.getEventTime());

                System.out.println("Venue: "
                        + event.getVenue());

                System.out.println("-------------------------");
            }
        }
    }
}

            // Save an Event
            
else if (choice == 7) {

    if (loggedInUser == null) {

        System.out.println("Please login first!");

    } else {

        System.out.print("Enter Event ID to save: ");
        int eventId = sc.nextInt();
        sc.nextLine();

        boolean result = savedEventDAO.saveEvent(
                loggedInUser.getUserId(),
                eventId
        );

        if (result) {

            System.out.println("Event saved successfully!");

        } else {

            System.out.println(
                    "Could not save event. Check the Event ID or whether it is already saved.");
        }
    }
}


            // View Saved Events
            
else if (choice == 8) {

    if (loggedInUser == null) {

        System.out.println("Please login first!");

    } else {

        System.out.println("\n===== MY SAVED EVENTS =====");

        ArrayList<Event> events =
                savedEventDAO.getSavedEvents(
                        loggedInUser.getUserId());

        if (events.isEmpty()) {

            System.out.println("You have no saved events yet.");

        } else {

            for (Event event : events) {

                System.out.println("Event ID: "
                        + event.getEventId());

                System.out.println("Title: "
                        + event.getTitle());

                System.out.println("Category: "
                        + event.getCategory());

                System.out.println("Date: "
                        + event.getEventDate());

                System.out.println("Time: "
                        + event.getEventTime());

                System.out.println("Venue: "
                        + event.getVenue());

                System.out.println("-------------------------");
            }
        }
    }
}


            // Contact Us
            
else if (choice == 9) {

    System.out.println("\n===== CONTACT US =====");

    System.out.print("Enter your name: ");
    String name = sc.nextLine();

    System.out.print("Enter your email: ");
    String email = sc.nextLine();

    System.out.print("Enter subject: ");
    String subject = sc.nextLine();

    System.out.print("Enter your message: ");
    String message = sc.nextLine();

    boolean result = contactDAO.submitMessage(
            name, email, subject, message);

    if (result) {

        System.out.println(
                "Your message has been submitted successfully!");

    } else {

        System.out.println(
                "Could not submit your message. Please try again.");
    }
}


            // Exit
            else if (choice == 10) {

                System.out.println(
                        "Thank you for using Campus Events Planner!");

                break;
            }

            // Invalid choice
            else {

                System.out.println("Invalid choice!");
            }
        }

        sc.close();
    }
}
