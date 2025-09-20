import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button";
import { useState } from "react";
import api from "@/config/axios";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";


function AddCategory() {
    const navigate = useNavigate();
    const [category_name, setcategory_name] = useState<string>('');
    async function addCategory(e: React.FormEvent) {
        e.preventDefault();
        try {
            const res = await api.post('/categories/', { name: category_name });
            if (!res) {
                toast.error("Someting went wrong.");
            }
            toast.success(res.data.message || "Created sucessfull!");
            navigate('/dashboard');
        } catch (error) {
            console.log(error)
        }
    }
    return (
        <div>
            <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
                <div className="w-full max-w-sm">
                    <div className="bg-white">
                        <h2 className='text-lg'>Add Category</h2>
                        <form onSubmit={addCategory}>
                            <div className="mb-2">
                                <label htmlFor="name" className="mb-4">Name</label>
                                <Input onChange={(e) => setcategory_name(e.target.value)} placeholder="Category Name" />
                            </div>
                            <Button type="submit">Add</Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddCategory