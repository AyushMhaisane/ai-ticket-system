import { z } from 'zod';

// New, user-friendly categories
const UserCategories = [
  'User Interface (UI)', 
  'Login/Access', 
  'Database/Data', 
  'Connectivity/Network', 
  'Payment/Billing',
  'Other'
];

export const TicketSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  description: z.string().min(10, { message: "Please provide more detail (min 10 chars)." }),
  
  // We REMOVED Priority from here because the user doesn't select it anymore.
  
  required_skill_name: z.enum(UserCategories, { 
    errorMap: () => ({ message: "Please select a valid category." }) 
  }),
});