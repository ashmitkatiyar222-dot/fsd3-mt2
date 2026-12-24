// Update these values directly or via VITE_STUDENT_NAME / VITE_STUDENT_ROLL_NUMBER in frontend/.env
export const STUDENT_INFO = {
  name: import.meta.env.VITE_STUDENT_NAME || 'Your Full Name',
  rollNumber: import.meta.env.VITE_STUDENT_ROLL_NUMBER || 'Your Roll Number',
};
