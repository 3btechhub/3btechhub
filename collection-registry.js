/* collection-registry module. */
export function collection(k){return ({service:"services",product:"products",technician:"technicians",workshop:"workshops",image:"images",video:"videos",file:"files",icon:"icons",region:"regions",language:"languages",theme:"themes",navigation:"navigation-items"})[k]||k}
