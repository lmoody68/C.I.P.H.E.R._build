import { useState, useRef, useCallback, useEffect } from 'react';

const useLipSync = () => {
  const [currentShape, setCurrentShape] = useState('X');
  const timerRef = useRef(null);

  const startTalking = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (Math.random() < 0.25) {
        setCurrentShape('X');
      } else {
        const shapes = ['B', 'C', 'D', 'E', 'C', 'B'];
        setCurrentShape(shapes[Math.floor(Math.random() * shapes.length)]);
      }
    }, 150);
  }, []);

  const stopTalking = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setCurrentShape('X');
  }, []);

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  return {
    currentShape, startTalking, stopTalking,
    processAudio: async () => [],
    startAnimation: () => {},
    stopAnimation: () => {},
    reset: stopTalking,
  };
};

export default useLipSync;
