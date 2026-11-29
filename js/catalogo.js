import { Producto } from "./modelo/Producto.js";

//  catálogo de prueba,  precios en platica crioll y peso en kg ya empacado


export const CATALOGO = [
  { id: "P01", nombre: "Cocadas tradicionales x12", descripcion: "Cocada blanca horneada, receta de la casa.", precio: 18000, peso: 0.4, categoria: "Dulces" },
  { id: "P02", nombre: "Cocadas de arequipe x12", descripcion: "Cocada rellena de arequipe artesanal.", precio: 22000, peso: 0.45, categoria: "Dulces" },
  { id: "P03", nombre: "Chips de coco tostado 150 g", descripcion: "Láminas de coco tostadas, sin azúcar añadida.", precio: 12000, peso: 0.2, categoria: "Pasabocas" },
  { id: "P04", nombre: "Coco rallado deshidratado 500 g", descripcion: "Para repostería y arroz con coco.", precio: 16500, peso: 0.5, categoria: "Despensa" },
  { id: "P05", nombre: "Leche de coco 400 ml", descripcion: "Leche de coco espesa, lista para cocinar.", precio: 9800, peso: 0.45, categoria: "Despensa" },
  { id: "P06", nombre: "Aceite de coco virgen 500 ml", descripcion: "Prensado en frío, uso en cocina y cuidado personal.", precio: 38000, peso: 0.6, categoria: "Despensa" },
  { id: "P07", nombre: "Jabón artesanal de coco", descripcion: "Barra de 120 g con aceite de coco.", precio: 14000, peso: 0.15, categoria: "Cuidado personal" },
  { id: "P08", nombre: "Kit arroz con coco x2", descripcion: "Mezcla lista para dos preparaciones de 4 porciones.", precio: 21000, peso: 0.8, categoria: "Despensa" }
].map((datos) => new Producto(datos));
