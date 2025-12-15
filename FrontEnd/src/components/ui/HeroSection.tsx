
import React from 'react';

interface HeroSectionProps {
    // botón interactivo en el futuro
    onButtonClick: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onButtonClick }) => {
    return (
        <div className="hero">
            <div>
                <h2>¡R3vive tu estilo!</h2><br />
                <p>La comunidad donde la moda nunca muere, evoluciona.</p>
            </div>
            <button onClick={onButtonClick}>Ver Inspiración</button>
        </div>
    );
};

export default HeroSection;