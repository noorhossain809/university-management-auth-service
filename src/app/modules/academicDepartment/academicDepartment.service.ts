import { SortOrder } from 'mongoose';
import { PaginationHelper } from '../../../helper/paginationHelper';
import { IAcademicFilters, IGenericResponse } from '../../../interface/common';
import { IPaginationOptions } from '../../../interface/paginations';
import {
  IAcademicDepartment,
  IAcademicDepartmentEvent,
} from './academicDepartment.interface';
import { AcademicDepartment } from './academicDepartment.model';
import { academicDepartmentSearchableField } from './academicDepartment.constant';
import { AcademicFaculty } from '../academicFaculty/academicFaculty.model';

const createAcademicDepartment = async (payload: IAcademicDepartment) => {
  const result = (await AcademicDepartment.create(payload)).populate(
    'academicFaculty'
  );
  return result;
};

const getAcademicDepartment = async (
  filters: IAcademicFilters,
  paginationOptions: IPaginationOptions
): Promise<IGenericResponse<IAcademicDepartment[]>> => {
  const { searchTerm, ...filtersData } = filters;
  const { page, limit, skip, sortBy, sortOrder } =
    PaginationHelper.calculatePagination(paginationOptions);

  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      $or: academicDepartmentSearchableField.map(field => ({
        [field]: {
          $regex: searchTerm,
          $options: 'i',
        },
      })),
    });
  }

  if (Object.keys(filtersData).length) {
    andConditions.push({
      $and: Object.entries(filtersData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereConditions =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  }

  const result = await AcademicDepartment.find(whereConditions)
    .populate('academicFaculty')
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await AcademicDepartment.countDocuments();
  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const singleAcademicDepartment = async (
  id: string
): Promise<IAcademicDepartment | null> => {
  const result = await AcademicDepartment.findById(id).populate(
    'academicFaculty'
  );
  return result;
};

const updateAcademicDepartment = async (
  id: string,
  payload: Partial<IAcademicDepartment>
): Promise<IAcademicDepartment | null> => {
  const result = await AcademicDepartment.findOneAndUpdate(
    { _id: id },
    payload,
    {
      new: true,
    }
  ).populate('academicFaculty');
  return result;
};
const deleteAcademicDepartment = async (
  id: string
): Promise<IAcademicDepartment | null> => {
  const result = await AcademicDepartment.findOneAndDelete({ _id: id });
  return result;
};

const createDepartmentFromEvent = async (e: IAcademicDepartmentEvent) => {
  const academicFaculty = await AcademicFaculty.findOne({
    syncId: e.academicFacultyId,
  });
  await AcademicDepartment.create({
    title: e.title,
    academicFaculty: academicFaculty?._id,
    syncId: e.id,
  });
};

const updateOneIntoDBFromEvent = async (e: IAcademicDepartmentEvent) => {
  const academicFaculty = await AcademicFaculty.findOne({
    syncId: e.academicFacultyId,
  });
  await AcademicDepartment.findOneAndUpdate(
    { syncId: e.id },
    {
      $set: {
        title: e.title,
        academicFaculty: academicFaculty?._id,
      },
    }
  );
};
const deleteOneIntoDBFromEvent = async (syncId: string) => {
  await AcademicDepartment.findOneAndDelete({ syncId });
};

export const AcademicDepartmentService = {
  createAcademicDepartment,
  getAcademicDepartment,
  singleAcademicDepartment,
  updateAcademicDepartment,
  deleteAcademicDepartment,
  createDepartmentFromEvent,
  updateOneIntoDBFromEvent,
  deleteOneIntoDBFromEvent,
};
