
import { useCallback, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuthContext';
import { toast } from 'sonner';
import { CategoryDataTable } from './compoments/categories_table';
// import { type category } from '@/types/category';
import { sampleCategories } from '@/data/sampleCategories';
import api from '@/config/axios';

export type category = {
    id: number
    name: string
    services: string[]
}



function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [categoriesData, setcategoriesData] = useState<category[]>([]);
    const [isLoadingCategories, setIsLoadingCategories] = useState(false);
    const handleLogout = useCallback(() => {
        // Use AuthContext logout which handles all cleanup
        logout();

        // Show success message
        toast.success('Logged out successfully');

        // Redirect to login (will be handled by AuthContext, but ensure it happens)
        navigate('/login', { replace: true });
    }, [logout, navigate]);
    
    async function getCategories() {
        setIsLoadingCategories(true);
        try {
            const response = await api.get('/categories/');
            console.log('Categories response:', response);
            
            if (response.data && Array.isArray(response.data)) {
                setcategoriesData(response.data);
            } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
                setcategoriesData(response.data.data);
            } else {
                console.warn('Unexpected response format:', response.data);
                setcategoriesData([]);
                toast.error("Categories not fetched - unexpected response format.");
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            // Use sample data as fallback
            setcategoriesData(sampleCategories);
            toast.error("Using sample data - couldn't fetch categories from server.");
        } finally {
            setIsLoadingCategories(false);
        }
    }
    useEffect(()=>{getCategories()},[]);
    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-6">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                            {user && (
                                <p className="text-sm text-gray-600">Welcome back, {user.username}!</p>
                            )}
                        </div>
                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
                        <div className="text-center">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">
                                Dashboard Content
                            </h2>

                            {user && (
                                <div className="bg-white shadow rounded-lg p-6 mb-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">User Information</h3>
                                    <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                                        <div>
                                            <dt className="text-sm font-medium text-gray-500">User ID</dt>
                                            <dd className="mt-1 text-sm text-gray-900">{user.id}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-medium text-gray-500">Username</dt>
                                            <dd className="mt-1 text-sm text-gray-900">{user.username}</dd>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <dt className="text-sm font-medium text-gray-500">Email</dt>
                                            <dd className="mt-1 text-sm text-gray-900">{user.email}</dd>
                                        </div>
                                    </dl>
                                </div>
                            )}
                        </div>
                        <div className="bg-white shadow rounded-lg p-6 mb-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Categories</h3>
                                <button 
                                    onClick={getCategories}
                                    disabled={isLoadingCategories}
                                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                                >
                                    {isLoadingCategories ? 'Loading...' : 'Refresh'}
                                </button>
                            </div>
                            {isLoadingCategories ? (
                                <div className="flex justify-center items-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                                </div>
                            ) : (
                                <CategoryDataTable data={categoriesData} />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;