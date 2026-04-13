import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { useNavigate, useLocation } from 'react-router-dom';

const BackButtonHandler = () => {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const backListener = App.addListener('backButton', (data) => {
            if (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/farmer/dashboard' || location.pathname === '/admin/dashboard') {
                // Determine if we should exit the app or just minimize
                // For now, let's just exit if on main entry points
                App.exitApp();
            } else {
                // Go back in history
                navigate(-1);
            }
        });

        return () => {
            backListener.then(handler => handler.remove());
        };
    }, [navigate, location]);

    return null; // This component doesn't render anything
};

export default BackButtonHandler;
