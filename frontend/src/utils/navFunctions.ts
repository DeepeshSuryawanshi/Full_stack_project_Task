import type { category } from "@/types/category";
import { useNavigate } from "react-router-dom";

export function EditCategoryLink(data:category){
    const navigate = useNavigate();
    navigate('/dashboard/cateogry/edit/:id',{state:data})
}