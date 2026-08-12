import React, { useContext, useEffect, useState } from 'react';
import AppContext from '../context/AppContext';

const GlobalLoadingBar = () => {
    const { dataLoading } = useContext(AppContext);
    const [progress, setProgress] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let interval;
        if (dataLoading) {
            setVisible(true);
            setProgress(15);
            
            // Simulate progress up to 90%
            interval = setInterval(() => {
                setProgress(prev => {
                    const maxProgress = 90;
                    if (prev >= maxProgress) return prev;
                    
                    // Slower progress as it gets closer to 90%
                    const step = Math.max(1, (maxProgress - prev) * 0.1);
                    return prev + step;
                });
            }, 300);
            
        } else {
            // Instantly complete when data is loaded
            setProgress(100);
            
            // Fade out and reset
            const timeout = setTimeout(() => {
                setVisible(false);
                setTimeout(() => setProgress(0), 300); // reset after fade out
            }, 400);
            
            return () => clearTimeout(timeout);
        }
        return () => clearInterval(interval);
    }, [dataLoading]);

    if (!visible && progress === 0) return null;

    return (
        <div className="fixed top-0 left-0 w-full h-1.5 z-[9999] pointer-events-none">
            <div 
                className={`h-full bg-primary-600 shadow-[0_0_10px_rgba(37,99,235,0.8),_0_0_5px_rgba(37,99,235,0.4)] ${!visible ? 'opacity-0 transition-opacity duration-300' : 'opacity-100'} transition-[width] duration-300 ease-out`}
                style={{ width: `${progress}%` }}
            />
        </div>
    );
};

export default GlobalLoadingBar;
