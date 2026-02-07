
export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface Box {
  id: string;
  user_id: string;
  box_number: number;
  name: string;
  cover_image_url?: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  objectCount?: number;
}

export interface InventoryObject {
  id: string;
  box_id: string;
  user_id: string;
  name: string;
  description: string;
  quantity: number;
  category_id?: string;
  tags: string[];
  custom_fields: Record<string, any>;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  photo_url?: string;
}

export type ViewState = 
  | 'LOGIN' 
  | 'DASHBOARD' 
  | 'BOX_DETAIL' 
  | 'CREATE_BOX' 
  | 'EDIT_BOX' 
  | 'CREATE_OBJECT' 
  | 'EDIT_OBJECT' 
  | 'SEARCH' 
  | 'QR_SCANNER' 
  | 'PROFILE';

export interface Language {
  code: 'en' | 'es';
  label: string;
}
