import { useEffect, useState, type ReactNode } from 'react'

import type { UserRole } from '../constants/roles'

import { AuthContext } from './authContextDef'
import {loginApi,getCurrentUserApi, type AuthUser} from '../api/authApi'
import type { User } from './authConstants';

export function AuthProvider({ children }: { children: ReactNode }) {

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(()=>localStorage.getItem('accessToken'));

  //old cookie approach - not using right now
  // useEffect(()=>{
  //   const getLoggedInUser = async()=>{
  //       try{
  //          const response = await getCurrentUserApi();
  //          setUser(response.data.user);
  //       }catch{
  //           setUser(null);
  //       }finally{
  //         setIsLoading(false);
  //       }
  //   } ;
  //   getLoggedInUser();
  // },[])

  useEffect(()=>{
    let isMounted = true;

    const getLoggedInUser = async()=>{
      const savedToken = localStorage.getItem('accessToken');
      if(!savedToken){
        if (isMounted) {
          setUser(null);
          setIsLoading(false);
        }
        return ;
      }
      try{
        const response = await getCurrentUserApi();
        if (isMounted) {
          setUser(response.data);
        }
      } catch (error: unknown) {
        const status =
          typeof error === 'object' && error !== null && 'response' in error
            ? (error as { response?: { status?: number } }).response?.status
            : undefined;

        if (status === 401) {
          localStorage.removeItem('accessToken');
          if (isMounted) {
            setToken(null);
          }
        }

        if (isMounted) {
          setUser(null);
        }
      } finally{
         if (isMounted) {
           setIsLoading(false);
         }
      }
    };
    void getLoggedInUser();

    return () => {
      isMounted = false;
    };
  },[])
   const login = async(email:string, password:string):Promise<{success:boolean;  message?:string}>=>{
      try{
        const response = await loginApi(email,password)

        localStorage.setItem('accessToken',response.token);
        setToken(response.token);

        const sessionUser : AuthUser = {
          name :response.data.name,
          email:response.data.email,
          role :response.data.role,
        };
          
        setUser(sessionUser);

        return {
          success:true,
          message:response.message
        }
      }catch (error: unknown) {
      let message = 'Unable to log in. Please try again.';

      if (typeof error === 'object' && error !== null && 'response' in error) {
        const apiError = error as {
          response?: {
            data?: {
              message?: string;
              errors?: Array<{ field: string; message: string }>;
            };
          };
        };

        const validationError = apiError.response?.data?.errors?.[0]?.message;
        message =
          validationError ?? apiError.response?.data?.message ?? message;
      }

      return {
        success: false,
        message,
      };
    }
  }

  const logout = () => {
    localStorage.removeItem('accessToken');
    setUser(null);
    setToken(null);
  }

  const hasRole = (allowedRoles: UserRole[]): boolean => {
    if (!user) return false
    return allowedRoles.includes(user.role)
  }

  const updateUser = (updateUser : AuthUser) => {
      setUser(updateUser);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user), // true if user is logged in, false if not
        isLoading,
        login,
        logout,
        hasRole,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
