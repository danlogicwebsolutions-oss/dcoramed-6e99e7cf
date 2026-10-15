export const HOSPITAL_ROLES = ['Reception','Doctor','Nurse','Pharmacy','Lab','Billing','Admin','IT','Radiology','Store'] as const

export const STAFF_ROLES = [
  { value: 'receptionist', label: 'Reception' },
  { value: 'doctor', label: 'Doctor' },
  { value: 'nurse', label: 'Nurse' },
  { value: 'pharmacist', label: 'Pharmacy' },
  { value: 'lab_tech', label: 'Lab Technician' },
  { value: 'cashier', label: 'Billing' },
  { value: 'admin', label: 'Admin' },
  { value: 'IT', label: '💻 IT Support' },
  { value: 'it', label: '💻 IT Support' },
  { value: 'radiologist', label: 'Radiology' },
  { value: 'store', label: 'Store' },
]

export const ENTRY_ROLES = [
  { id: 'reception', label: 'Reception', icon: '🏥' },
  { id: 'doctor', label: 'Doctor', icon: '👨‍⚕️' },
  { id: 'pharmacy', label: 'Pharmacy', icon: '💊' },
  { id: 'lab', label: 'Diagnostics', icon: '🧪' },
  { id: 'billing', label: 'Billing', icon: '💳' },
  { id: 'admin', label: 'Admin', icon: '⚙️' },
  { id: 'IT', label: 'IT Support', icon: '💻' },
]
