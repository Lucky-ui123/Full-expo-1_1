export const MOCK_USER = {
  id: "W-1934",
  phone: "+1234567890",
  name: "Lingesh",
  city: "New York",
  roles: ["Waiter", "Chef"],
  experience: "3 Years",
  kycStatus: "Completed", // Pending, Completed, Rejected
  totalEarnings: 450.50,
  rating: 4.8
};

export const MOCK_JOBS = [
  {
    id: 1,
    role: "Waiter",
    customer: "Ramesh Sharma",
    location: "Hyderabad",
    date: "Today",
    time: "6 PM - 12 AM",
    duration: "6 hours",
    pay: 1200,
    instructions: "Please wear formal uniform and arrive 15 minutes early.",
    status: "new"
  },
  {
    id: 2,
    role: "Chef",
    customer: "Priya Patel",
    location: "Kondapur",
    date: "Tomorrow",
    time: "10 AM - 4 PM",
    duration: "6 hours",
    pay: 1500,
    instructions: "Prepare South Indian vegetarian lunch for 20 guests.",
    status: "new"
  },
  {
    id: 3,
    role: "Cleaner",
    customer: "Tech Hub Offices",
    location: "Madhapur",
    date: "Mon, 22nd Mar",
    time: "8 AM - 12 PM",
    duration: "4 hours",
    pay: 600,
    status: "completed",
    instructions: "Deep cleaning required across the main conference rooms."
  }
];

export const MOCK_EARNINGS_HISTORY = [
  { id: "E-1", date: "Mar 18", time: "8 AM - 12 PM", location: "Madhapur", secondsWorked: 14400, jobRef: "J-103", amount: 60.00 },
  { id: "E-2", date: "Mar 15", time: "2 PM - 6 PM", location: "Kondapur", secondsWorked: 14400, jobRef: "J-099", amount: 120.00 },
  { id: "E-3", date: "Mar 12", time: "9 AM - 2 PM", location: "Hyderabad", secondsWorked: 18000, jobRef: "J-098", amount: 80.00 }
];
