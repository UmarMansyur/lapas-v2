const typeSupplier = (v: string) => {
    if(v === 'pabrik') {
        return 'Supplier Pabrik(Snack/Makanan/Minuman)';
    } else if(v === 'agen') {
        return 'Supplier Jajanan Basah';
    } else {
        return 'Supplier Lainnya';
    }
}

export {
    typeSupplier
}