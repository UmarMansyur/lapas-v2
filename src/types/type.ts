export type UserType = {
    id: number,
    username: string,
    email: string,
    phone: string,
    gender: string,
    birth_date: string,
    address: string,
    thumbnail: string,
}
export type Outlet = {
    id: number,
    name: string,
    block_id: number,
    address: string,
    status?: boolean,
    type?: string,
}

export type Role = {
    id: number,
    name: string,
    status?: boolean
}

export type Bank = {
    id: number,
    code: string,
    bank_name: string,
    rekening: string,
    rekening_name: string
}

export type ProductCategory = {
    id: number,
    name: string
}

export type Product = {
    id: number,
    outlet_id?: number,
    barcode: string,
    category_id: number,
    unit_id: number,
    name: string,
    price: number | string,
    sale_price: number | string,
    is_cashback: boolean,
    is_active?: boolean,
}

export type Inventory = {
    id: number,
    product_id: number,
    outlet_id: number,
    stock: number | string,
    product: Product
}

export type ProductUnit = {
    id: number,
    name: string
}

export type Unit = {
    id: number,
    name: string
}

export type Block = {
    id: number,
    name: string
}

export type Supplier = {
    id: number,
    outlet_id?: string,
    company_name?: string,
    name: string,
    code?: string,
    address: string,
    phone: string,
    email: string,
    type?: string,
}

export type Prisoner = {
    
    id: string,
    block_id: number,
    registration_number: string,
    nik: string,
    name: string,
    address: string,
    gender: string,
    birth_date: string,
    birth_place: string,
    room_number: string,
    status: string,
    photo: string
}
