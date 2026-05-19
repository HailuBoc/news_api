export interface BaseResponse<T = any> {
  Success: boolean;
  Message: string;
  Object: T | null;
  Errors: string[] | null;
}

export interface PaginatedResponse<T = any> {
  Success: boolean;
  Message: string;
  Object: T[];
  PageNumber: number;
  PageSize: number;
  TotalSize: number;
  Errors: null;
}

export const successResponse = <T>(data: T, message: string = 'Success'): BaseResponse<T> => ({
  Success: true,
  Message: message,
  Object: data,
  Errors: null,
});

export const errorResponse = (message: string, errors: string[] | null = null): BaseResponse => ({
  Success: false,
  Message: message,
  Object: null,
  Errors: errors,
});

export const paginatedResponse = <T>(
  data: T[],
  pageNumber: number,
  pageSize: number,
  totalSize: number,
  message: string = 'Success'
): PaginatedResponse<T> => ({
  Success: true,
  Message: message,
  Object: data,
  PageNumber: pageNumber,
  PageSize: pageSize,
  TotalSize: totalSize,
  Errors: null,
});
