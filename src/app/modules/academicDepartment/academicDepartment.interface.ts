import { Model, Types } from 'mongoose';
import { IAcademicFaculty } from '../academicFaculty/academicFaculty.interface';

export type IAcademicDepartment = {
  title: string;
  academicFaculty: Types.ObjectId | IAcademicFaculty;
  syncId: string;
};

export type IAcademicDepartmentEvent = {
  title: string;
  academicFacultyId: string;
  id: string;
};

export type AcademicDepartmentModel = Model<IAcademicDepartment>;
