export const gender = ['male', 'female'];
export const bloodGroup = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const designation = ['Professor', 'Lecturer'];

export const facultyFilterableFields = [
  'searchTerm',
  'id',
  'bloodGroup',
  'email',
  'contactNo',
  'emergencyContactNo',
  'academicFaculty',
  'academicDepartment',
  'designation',
];

export const facultySearchableFields = [
  'id',
  'email',
  'contactNo',
  'bloodGroup',
  'emergencyContactNo',
  'name.firstName',
  'name.lastName',
  'name.middleName',
];

export const EVENT_FACULTY_UPDATED = 'faculty.updated';
