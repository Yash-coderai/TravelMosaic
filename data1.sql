CREATE DATABASE IF NOT EXISTS travelmosaic;
USE travelmosaic;

CREATE TABLE IF NOT EXISTS Customer (
    CustID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone CHAR(10) NOT NULL CHECK (LENGTH(Phone) = 10),
    Address VARCHAR(255),
    password varchar(255)
);

CREATE TABLE IF NOT EXISTS TravelPackage (
    PackageID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Destination VARCHAR(100) NOT NULL,
    Price DECIMAL(10,2) NOT NULL CHECK (Price > 0),
    Duration INT NOT NULL CHECK (Duration > 0)
);

CREATE TABLE IF NOT EXISTS PackageDetails (
    DetailID INT AUTO_INCREMENT PRIMARY KEY,
    PackageID INT NOT NULL,
    Type VARCHAR(100),
    Description TEXT NOT NULL,
    Price DECIMAL(10,2) NOT NULL CHECK (Price > 0),
    FOREIGN KEY (PackageID) REFERENCES TravelPackage(PackageID)
);

CREATE TABLE IF NOT EXISTS Booking (
    BookingID INT AUTO_INCREMENT PRIMARY KEY,
    CustID INT NOT NULL,
    Date DATE NOT NULL,
    NoOfPersons INT NOT NULL CHECK (NoOfPersons >= 1),
    TotalAmount DECIMAL(10,2) CHECK (TotalAmount >= 0),
    Status ENUM('Confirmed','Cancelled') DEFAULT 'Confirmed',
    FOREIGN KEY (CustID) REFERENCES Customer(CustID)
);

CREATE TABLE IF NOT EXISTS BookingDetails (
    BookingID INT NOT NULL,
    PackageID INT NOT NULL,
    Subtotal DECIMAL(10,2) CHECK (Subtotal >= 0),
    PRIMARY KEY (BookingID, PackageID),
    FOREIGN KEY (BookingID) REFERENCES Booking(BookingID),
    FOREIGN KEY (PackageID) REFERENCES TravelPackage(PackageID)
);

CREATE TABLE IF NOT EXISTS Payment (
    PayID INT AUTO_INCREMENT PRIMARY KEY,
    BookingID INT NOT NULL,
    Amount DECIMAL(10,2) NOT NULL CHECK (Amount > 0),
    Mode ENUM('CreditCard','DebitCard','UPI','NetBanking','Cash'),
    Date DATE NOT NULL,
    FOREIGN KEY (BookingID) REFERENCES Booking(BookingID)
);

CREATE TABLE IF NOT EXISTS Discount (
    DiscountID INT AUTO_INCREMENT PRIMARY KEY,
    PackageID INT NOT NULL,
    Percent DECIMAL(5,2) CHECK (Percent BETWEEN 0 AND 100),
    FOREIGN KEY (PackageID) REFERENCES TravelPackage(PackageID)
);

CREATE TABLE IF NOT EXISTS CustomTrip (
    TripID INT AUTO_INCREMENT PRIMARY KEY,
    CustID INT NOT NULL,
    StartDate DATE NOT NULL,
    EndDate DATE NOT NULL,
    Budget DECIMAL(10,2) NOT NULL CHECK (Budget > 0),
    Status ENUM('Planned','Completed','Cancelled') DEFAULT 'Planned',
    FOREIGN KEY (CustID) REFERENCES Customer(CustID),
    CHECK (StartDate < EndDate)
);

CREATE TABLE IF NOT EXISTS TripActivity (
    ActivityID INT AUTO_INCREMENT PRIMARY KEY,
    TripID INT NOT NULL,
    Name VARCHAR(100),
    Type VARCHAR(100),
    Cost DECIMAL(10,2) CHECK (Cost > 0),
    FOREIGN KEY (TripID) REFERENCES CustomTrip(TripID) 
);
CREATE TABLE IF NOT EXISTS CustomTripOptions (
    OptionID INT AUTO_INCREMENT PRIMARY KEY,
    TripID INT NOT NULL,
    OptionType ENUM('Hotel','Meal Plan','Travel Mode') NOT NULL,
    Cost DECIMAL(10,2) NOT NULL CHECK (Cost > 0),
    IsSelected BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (TripID) REFERENCES CustomTrip(TripID)
);


CREATE TABLE IF NOT EXISTS Feedback (
    FeedbackID INT AUTO_INCREMENT PRIMARY KEY,
    CustID INT NOT NULL,
    Date DATE NOT NULL,
    Comments VARCHAR(500),
    FOREIGN KEY (CustID) REFERENCES Customer(CustID)
);

INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (1, 'Manali Adventure Package', 'Manali, Kullu, Shimla', 17500.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (1, 'Activities', 'Sightseeing, Trekking, Solang Valley Visit', 6250.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (1, 'Hotel', '3-Star Standard Hotel', 5000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (1, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 2500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (1, 'Travel Mode', 'AC Volvo Coach', 3750.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (2, 'Shimla-Manali-Dalhousie-Amritsar', 'Shimla, Manali, Dalhousie, Amritsar', 33600.0, 10);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (2, 'Activities', 'Sightseeing, Trekking, Solang Valley Visit', 12000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (2, 'Hotel', '3-Star Standard Hotel', 9600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (2, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 4800.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (2, 'Travel Mode', 'AC Volvo Coach', 7200.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (3, 'Nainital Tour', 'Nainital, Bhimtal', 11200.0, 4);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (3, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 4000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (3, 'Hotel', '3-Star Standard Hotel', 3200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (3, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (3, 'Travel Mode', 'AC Coach', 2400.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (4, 'Corbett-Nainital Tour', 'Jim Corbett National Park, Nainital', 15400.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (4, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 5500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (4, 'Hotel', '3-Star Standard Hotel', 4400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (4, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 2200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (4, 'Travel Mode', 'AC Coach', 3300.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (5, 'Delhi-Taj Mahal-Agra-Delhi', 'Agra, Delhi', 1260.0, 1);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (5, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 450.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (5, 'Hotel', '3-Star Standard Hotel', 360.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (5, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 180.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (5, 'Travel Mode', 'AC Coach', 270.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (6, 'Best of Rajasthan', 'Jaipur, Jodhpur, Udaipur, Mount Abu', 23302.0, 9);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (6, 'Activities', 'Fort Visits, Cultural Dance, City Palace Tour', 8322.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (6, 'Hotel', '3-Star Standard Hotel', 6658.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (6, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 3329.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (6, 'Travel Mode', 'AC Coach', 4993.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (7, 'Best of Gujarat', 'Ahmedabad, Dwarka, Somnath, Gir', 21000.0, 6);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (7, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 7500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (7, 'Hotel', '3-Star Standard Hotel', 6000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (7, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (7, 'Travel Mode', 'AC Coach', 4500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (8, 'Gujarat Panch Dwarka Tour', 'Dwarka, Bet Dwarka, Somnath', 25200.0, 9);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (8, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 9000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (8, 'Hotel', '3-Star Standard Hotel', 7200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (8, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 3600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (8, 'Travel Mode', 'AC Coach', 5400.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (9, 'Majestic Gujarat Yatra', 'Ahmedabad, Gir, Dwarka', 21700.0, 7);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (9, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 7750.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (9, 'Hotel', '3-Star Standard Hotel', 6200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (9, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 3100.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (9, 'Travel Mode', 'AC Coach', 4650.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (10, 'Golden Goa', 'Goa', 8400.0, 4);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (10, 'Activities', 'Beach Activities, Water Sports, Local Market Visit', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (10, 'Hotel', '3-Star Standard Hotel', 2400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (10, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (10, 'Travel Mode', 'AC Volvo Coach', 1800.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (11, 'Goa - Gokarna Extended', 'Goa, Gokarna', 12600.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (11, 'Activities', 'Beach Activities, Water Sports, Local Market Visit', 4500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (11, 'Hotel', '3-Star Standard Hotel', 3600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (11, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1800.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (11, 'Travel Mode', 'AC Volvo Coach', 2700.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (12, 'Enchanting Kerala', 'Cochin, Munnar, Thekkady, Alleppey', 19600.0, 6);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (12, 'Activities', 'Backwaters Cruise, Tea Gardens, Houseboat Stay', 7000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (12, 'Hotel', '3-Star Standard Hotel', 5600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (12, 'Meal Plan', 'Breakfast + Dinner (South Indian Veg)', 2800.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (12, 'Travel Mode', 'AC Coach', 4200.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (13, 'Kerala-Kanyakumari Tour', 'Kerala, Kanyakumari', 26600.0, 9);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (13, 'Activities', 'Backwaters Cruise, Tea Gardens, Houseboat Stay', 9500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (13, 'Hotel', '3-Star Standard Hotel', 7600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (13, 'Meal Plan', 'Breakfast + Dinner (South Indian Veg)', 3800.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (13, 'Travel Mode', 'AC Coach', 5700.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (14, 'Wayanad - Mysore - Coorg', 'Wayanad, Mysore, Coorg', 18900.0, 6);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (14, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 6750.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (14, 'Hotel', '3-Star Standard Hotel', 5400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (14, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 2700.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (14, 'Travel Mode', 'AC Coach', 4050.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (15, 'Coastal Karnataka Tour', 'Mangalore, Udupi, Gokarna', 18200.0, 7);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (15, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 6500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (15, 'Hotel', '3-Star Standard Hotel', 5200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (15, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 2600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (15, 'Travel Mode', 'AC Coach', 3900.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (16, 'Bellary-Hampi Tour', 'Hampi, Pattadakal, Badami', 10500.0, 4);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (16, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 3750.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (16, 'Hotel', '3-Star Standard Hotel', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (16, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (16, 'Travel Mode', 'AC Coach', 2250.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (17, 'Leh with Nubra Valley', 'Leh, Nubra Valley', 29400.0, 7);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (17, 'Activities', 'Mountain Views, Lakes, Monastery Visits', 10500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (17, 'Hotel', '3-Star Standard Hotel', 8400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (17, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 4200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (17, 'Travel Mode', 'AC SUV/Tempo Traveller', 6300.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (18, 'Kashmir Package Paradise', 'Srinagar, Gulmarg, Pahalgam', 32200.0, 8);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (18, 'Activities', 'Mountain Views, Lakes, Monastery Visits', 11500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (18, 'Hotel', '3-Star Standard Hotel', 9200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (18, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 4600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (18, 'Travel Mode', 'AC SUV/Tempo Traveller', 6900.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (19, 'Kedarnath - Badrinath Circuit', 'Kedarnath, Badrinath', 28700.0, 7);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (19, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 10250.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (19, 'Hotel', '3-Star Standard Hotel', 8200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (19, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 4100.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (19, 'Travel Mode', 'AC Coach', 6150.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (20, 'Amarnath Yatra Complete', 'Amarnath, Srinagar', 31002.0, 11);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (20, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 11072.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (20, 'Hotel', '3-Star Standard Hotel', 8858.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (20, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 4429.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (20, 'Travel Mode', 'AC Coach', 6643.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (21, 'Vaishno Devi - Katra Special', 'Katra, Vaishno Devi', 8400.0, 3);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (21, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (21, 'Hotel', '3-Star Standard Hotel', 2400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (21, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (21, 'Travel Mode', 'AC Coach', 1800.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (22, 'Haridwar-Rishikesh Day Tour', 'Haridwar, Rishikesh', 1120.0, 1);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (22, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (22, 'Hotel', '3-Star Standard Hotel', 320.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (22, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 160.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (22, 'Travel Mode', 'AC Coach', 240.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (23, 'Mussoorie - Rishikesh - Haridwar', 'Mussoorie, Rishikesh, Haridwar', 9800.0, 3);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (23, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 3500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (23, 'Hotel', '3-Star Standard Hotel', 2800.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (23, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (23, 'Travel Mode', 'AC Coach', 2100.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (24, 'Gangtok-Darjeeling Tour', 'Gangtok, Darjeeling', 21000.0, 6);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (24, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 7500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (24, 'Hotel', '3-Star Standard Hotel', 6000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (24, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (24, 'Travel Mode', 'AC Coach', 4500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (25, 'Sri Kamakhya Temple Tour', 'Kamakhya, Guwahati', 10500.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (25, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 3750.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (25, 'Hotel', '3-Star Standard Hotel', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (25, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (25, 'Travel Mode', 'AC Coach', 2250.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (26, 'Bhubaneshwar - Konark - Puri - Chilka Lake', 'Bhubaneswar, Konark, Puri, Chilka', 11200.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (26, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 4000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (26, 'Hotel', '3-Star Standard Hotel', 3200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (26, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1600.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (26, 'Travel Mode', 'AC Coach', 2400.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (27, 'Bhubaneswar - Araku - Vizag', 'Bhubaneswar, Araku, Vizag', 21000.0, 9);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (27, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 7500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (27, 'Hotel', '3-Star Standard Hotel', 6000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (27, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (27, 'Travel Mode', 'AC Coach', 4500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (28, 'Puri Beach & Temples', 'Puri', 8400.0, 4);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (28, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (28, 'Hotel', '3-Star Standard Hotel', 2400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (28, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (28, 'Travel Mode', 'AC Coach', 1800.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (29, 'Kolkata Cultural Tour', 'Kolkata', 9800.0, 4);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (29, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 3500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (29, 'Hotel', '3-Star Standard Hotel', 2800.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (29, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (29, 'Travel Mode', 'AC Coach', 2100.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (30, 'Darjeeling - Kalimpong - Pelling', 'Darjeeling, Kalimpong, Pelling', 24500.0, 8);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (30, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 8750.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (30, 'Hotel', '3-Star Standard Hotel', 7000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (30, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 3500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (30, 'Travel Mode', 'AC Coach', 5250.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (31, 'Kerala Splendours', 'Kerala', 21000.0, 7);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (31, 'Activities', 'Backwaters Cruise, Tea Gardens, Houseboat Stay', 7500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (31, 'Hotel', '3-Star Standard Hotel', 6000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (31, 'Meal Plan', 'Breakfast + Dinner (South Indian Veg)', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (31, 'Travel Mode', 'AC Coach', 4500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (32, 'Calicut - Bekal - Wayanad', 'Calicut, Bekal, Wayanad', 14700.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (32, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 5250.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (32, 'Hotel', '3-Star Standard Hotel', 4200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (32, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 2100.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (32, 'Travel Mode', 'AC Coach', 3150.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (33, 'Vizag - Araku Valley', 'Vizag, Araku', 8400.0, 3);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (33, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 3000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (33, 'Hotel', '3-Star Standard Hotel', 2400.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (33, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 1200.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (33, 'Travel Mode', 'AC Coach', 1800.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (34, 'Best of Vietnam & Cambodia with Angkor Wat', 'Siem Reap, Hanoi, Halong Bay, Ho Chi Minh', 77000.0, 8);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (34, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 27500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (34, 'Hotel', '3-Star Standard Hotel', 22000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (34, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 11000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (34, 'Travel Mode', 'AC Coach', 16500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (35, 'Best of Thailand - Bangkok & Pattaya', 'Bangkok, Pattaya', 45500.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (35, 'Activities', 'City Tour, Theme Park Visit, Island Excursion', 16250.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (35, 'Hotel', '3-Star Standard Hotel', 13000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (35, 'Meal Plan', 'Breakfast + Dinner (Continental)', 6500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (35, 'Travel Mode', 'AC Coach', 9750.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (36, 'European Discovery', 'UK, France, Belgium, Netherlands, Germany, Switzerland, Italy', 196000.0, 14);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (36, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 70000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (36, 'Hotel', '3-Star Standard Hotel', 56000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (36, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 28000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (36, 'Travel Mode', 'AC Coach', 42000.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (37, 'Glimpse of Europe - France, Germany, Switzerland, Italy', 'France, Germany, Switzerland, Italy', 147000.0, 11);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (37, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 52500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (37, 'Hotel', '3-Star Standard Hotel', 42000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (37, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 21000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (37, 'Travel Mode', 'AC Coach', 31500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (38, 'Vietnam & Cambodia Explorer', 'Vietnam, Cambodia', 73500.0, 8);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (38, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 26250.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (38, 'Hotel', '3-Star Standard Hotel', 21000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (38, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 10500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (38, 'Travel Mode', 'AC Coach', 15750.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (39, 'Best of Australia - Gold Coast, Cairns, Melbourne, Sydney', 'Australia - Gold Coast, Cairns, Melbourne, Sydney', 210000.0, 12);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (39, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 75000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (39, 'Hotel', '3-Star Standard Hotel', 60000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (39, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 30000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (39, 'Travel Mode', 'AC Coach', 45000.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (40, 'Best of USA with Orlando', 'USA - New York, Washington DC, Niagara, Orlando', 245000.0, 15);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (40, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 87500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (40, 'Hotel', '3-Star Standard Hotel', 70000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (40, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 35000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (40, 'Travel Mode', 'AC Coach', 52500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (41, 'Singapore Exclusive', 'Singapore', 49000.0, 4);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (41, 'Activities', 'City Tour, Theme Park Visit, Island Excursion', 17500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (41, 'Hotel', '3-Star Standard Hotel', 14000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (41, 'Meal Plan', 'Breakfast + Dinner (Continental)', 7000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (41, 'Travel Mode', 'AC Coach', 10500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (42, 'Malaysia Highlights', 'Kuala Lumpur, Genting', 45500.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (42, 'Activities', 'City Tour, Theme Park Visit, Island Excursion', 16250.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (42, 'Hotel', '3-Star Standard Hotel', 13000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (42, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 6500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (42, 'Travel Mode', 'AC Coach', 9750.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (43, 'Vietnam Explorer Package', 'Hanoi, Halong Bay, Ho Chi Minh', 63000.0, 7);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (43, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 22500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (43, 'Hotel', '3-Star Standard Hotel', 18000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (43, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 9000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (43, 'Travel Mode', 'AC Coach', 13500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (44, 'Cambodia & Angkor Special', 'Siem Reap, Angkor Wat', 59500.0, 6);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (44, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 21250.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (44, 'Hotel', '3-Star Standard Hotel', 17000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (44, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 8500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (44, 'Travel Mode', 'AC Coach', 12750.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (45, 'Dubai Short Escape', 'Dubai', 56000.0, 4);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (45, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 20000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (45, 'Hotel', '3-Star Standard Hotel', 16000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (45, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 8000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (45, 'Travel Mode', 'AC Coach', 12000.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (46, 'Mauritius Beach Holiday', 'Mauritius', 126000.0, 7);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (46, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 45000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (46, 'Hotel', '3-Star Standard Hotel', 36000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (46, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 18000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (46, 'Travel Mode', 'AC Coach', 27000.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (47, 'Sri Lanka Ramayana Trail', 'Sri Lanka - Dambulla, Kandy, Nuwara Eliya, Bentota', 66500.0, 6);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (47, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 23750.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (47, 'Hotel', '3-Star Standard Hotel', 19000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (47, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 9500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (47, 'Travel Mode', 'AC Coach', 14250.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (48, 'Maldives Beach Getaway', 'Maldives', 105000.0, 5);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (48, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 37500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (48, 'Hotel', '3-Star Standard Hotel', 30000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (48, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 15000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (48, 'Travel Mode', 'AC Coach', 22500.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (49, 'Nepal Cultural & Adventure', 'Kathmandu, Pokhara', 42000.0, 6);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (49, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 15000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (49, 'Hotel', '3-Star Standard Hotel', 12000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (49, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 6000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (49, 'Travel Mode', 'AC Coach', 9000.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (50, 'Bhutan Fly-In Experience', 'Thimphu, Paro', 84000.0, 7);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (50, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 30000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (50, 'Hotel', '3-Star Standard Hotel', 24000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (50, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 12000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (50, 'Travel Mode', 'AC Coach', 18000.0);
INSERT INTO TravelPackage (PackageID, Name, Destination, Price, Duration) VALUES (51, 'Vietnam Cruise Package', 'Vietnam Cruise & Ports', 87500.0, 9);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (51, 'Activities', 'City Sightseeing, Local Market, Heritage Attractions', 31250.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (51, 'Hotel', '3-Star Standard Hotel', 25000.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (51, 'Meal Plan', 'Breakfast + Dinner (North Indian Veg)', 12500.0);
INSERT INTO PackageDetails (PackageID, Type, Description, Price) VALUES (51, 'Travel Mode', 'AC Coach', 18750.0);
INSERT INTO Discount (PackageID, Percent) VALUES (1, 9);
INSERT INTO Discount (PackageID, Percent) VALUES (2, 20);
INSERT INTO Discount (PackageID, Percent) VALUES (3, 16);
INSERT INTO Discount (PackageID, Percent) VALUES (4, 0);
INSERT INTO Discount (PackageID, Percent) VALUES (5, 19);
INSERT INTO Discount (PackageID, Percent) VALUES (6, 18);
INSERT INTO Discount (PackageID, Percent) VALUES (7, 3);
INSERT INTO Discount (PackageID, Percent) VALUES (8, 2);
INSERT INTO Discount (PackageID, Percent) VALUES (9, 3);
INSERT INTO Discount (PackageID, Percent) VALUES (10, 10);
INSERT INTO Discount (PackageID, Percent) VALUES (11, 5);
INSERT INTO Discount (PackageID, Percent) VALUES (12, 7);
INSERT INTO Discount (PackageID, Percent) VALUES (13, 12);
INSERT INTO Discount (PackageID, Percent) VALUES (14, 14);
INSERT INTO Discount (PackageID, Percent) VALUES (15, 6);
INSERT INTO Discount (PackageID, Percent) VALUES (16, 12);
INSERT INTO Discount (PackageID, Percent) VALUES (17, 3);
INSERT INTO Discount (PackageID, Percent) VALUES (18, 12);
INSERT INTO Discount (PackageID, Percent) VALUES (19, 20);
INSERT INTO Discount (PackageID, Percent) VALUES (20, 16);
INSERT INTO Discount (PackageID, Percent) VALUES (21, 13);
INSERT INTO Discount (PackageID, Percent) VALUES (22, 14);
INSERT INTO Discount (PackageID, Percent) VALUES (23, 3);
INSERT INTO Discount (PackageID, Percent) VALUES (24, 16);
INSERT INTO Discount (PackageID, Percent) VALUES (25, 8);
INSERT INTO Discount (PackageID, Percent) VALUES (26, 2);
INSERT INTO Discount (PackageID, Percent) VALUES (27, 1);
INSERT INTO Discount (PackageID, Percent) VALUES (28, 4);
INSERT INTO Discount (PackageID, Percent) VALUES (29, 15);
INSERT INTO Discount (PackageID, Percent) VALUES (30, 10);
INSERT INTO Discount (PackageID, Percent) VALUES (31, 17);
INSERT INTO Discount (PackageID, Percent) VALUES (32, 12);
INSERT INTO Discount (PackageID, Percent) VALUES (33, 11);
INSERT INTO Discount (PackageID, Percent) VALUES (34, 3);
INSERT INTO Discount (PackageID, Percent) VALUES (35, 12);
INSERT INTO Discount (PackageID, Percent) VALUES (36, 16);
INSERT INTO Discount (PackageID, Percent) VALUES (37, 10);
INSERT INTO Discount (PackageID, Percent) VALUES (38, 1);
INSERT INTO Discount (PackageID, Percent) VALUES (39, 12);
INSERT INTO Discount (PackageID, Percent) VALUES (40, 17);
INSERT INTO Discount (PackageID, Percent) VALUES (41, 11);
INSERT INTO Discount (PackageID, Percent) VALUES (42, 13);
INSERT INTO Discount (PackageID, Percent) VALUES (43, 17);
INSERT INTO Discount (PackageID, Percent) VALUES (44, 18);
INSERT INTO Discount (PackageID, Percent) VALUES (45, 5);
INSERT INTO Discount (PackageID, Percent) VALUES (46, 9);
INSERT INTO Discount (PackageID, Percent) VALUES (47, 20);
INSERT INTO Discount (PackageID, Percent) VALUES (48, 12);
INSERT INTO Discount (PackageID, Percent) VALUES (49, 13);
INSERT INTO Discount (PackageID, Percent) VALUES (50, 4);
INSERT INTO Discount (PackageID, Percent) VALUES (51, 13);

-- BOOKING (CustID)
ALTER TABLE Booking 
DROP FOREIGN KEY Booking_ibfk_1;

ALTER TABLE Booking
ADD CONSTRAINT Booking_ibfk_1
FOREIGN KEY (CustID) REFERENCES Customer(CustID)
ON DELETE CASCADE
ON UPDATE CASCADE;


-- CUSTOMTRIP (CustID)
ALTER TABLE CustomTrip 
DROP FOREIGN KEY CustomTrip_ibfk_1;

ALTER TABLE CustomTrip
ADD CONSTRAINT CustomTrip_ibfk_1
FOREIGN KEY (CustID) REFERENCES Customer(CustID)
ON DELETE CASCADE
ON UPDATE CASCADE;


-- FEEDBACK (CustID)
ALTER TABLE Feedback 
DROP FOREIGN KEY Feedback_ibfk_1;

ALTER TABLE Feedback
ADD CONSTRAINT Feedback_ibfk_1
FOREIGN KEY (CustID) REFERENCES Customer(CustID)
ON DELETE CASCADE
ON UPDATE CASCADE;


-- BOOKINGDETAILS (BookingID + PackageID)
ALTER TABLE BookingDetails
DROP FOREIGN KEY BookingDetails_ibfk_1,
DROP FOREIGN KEY BookingDetails_ibfk_2;

ALTER TABLE BookingDetails
ADD CONSTRAINT BookingDetails_ibfk_1
FOREIGN KEY (BookingID) REFERENCES Booking(BookingID)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE BookingDetails
ADD CONSTRAINT BookingDetails_ibfk_2
FOREIGN KEY (PackageID) REFERENCES TravelPackage(PackageID)
ON DELETE CASCADE
ON UPDATE CASCADE;


-- PAYMENT (BookingID)
ALTER TABLE Payment
DROP FOREIGN KEY Payment_ibfk_1;

ALTER TABLE Payment
ADD CONSTRAINT Payment_ibfk_1
FOREIGN KEY (BookingID) REFERENCES Booking(BookingID)
ON DELETE CASCADE
ON UPDATE CASCADE;


-- TRIP ACTIVITY (TripID)
ALTER TABLE TripActivity
DROP FOREIGN KEY TripActivity_ibfk_1;

ALTER TABLE TripActivity
ADD CONSTRAINT TripActivity_ibfk_1
FOREIGN KEY (TripID) REFERENCES CustomTrip(TripID)
ON DELETE CASCADE
ON UPDATE CASCADE;


-- CUSTOM TRIP OPTIONS (TripID)
ALTER TABLE CustomTripOptions
DROP FOREIGN KEY CustomTripOptions_ibfk_1;

ALTER TABLE CustomTripOptions
ADD CONSTRAINT CustomTripOptions_ibfk_1
FOREIGN KEY (TripID) REFERENCES CustomTrip(TripID)
ON DELETE CASCADE
ON UPDATE CASCADE;


-- PACKAGE DETAILS (PackageID)
ALTER TABLE PackageDetails
DROP FOREIGN KEY PackageDetails_ibfk_1;

ALTER TABLE PackageDetails
ADD CONSTRAINT PackageDetails_ibfk_1
FOREIGN KEY (PackageID) REFERENCES TravelPackage(PackageID)
ON DELETE CASCADE
ON UPDATE CASCADE;


-- DISCOUNT (PackageID)
ALTER TABLE Discount
DROP FOREIGN KEY Discount_ibfk_1;

ALTER TABLE Discount
ADD CONSTRAINT Discount_ibfk_1
FOREIGN KEY (PackageID) REFERENCES TravelPackage(PackageID)
ON DELETE CASCADE
ON UPDATE CASCADE;