import React from 'react';

interface FilterChipProps {
    // La etiqueta o nombre que se muestra en el chip (ej. Zapatillas)
    label: string;

    // Indica si este chip está seleccionado actualmente (para aplicar la clase 'active')
    isActive: boolean;

    // Función que se ejecuta cuando el usuario hace clic en el chip
    onClick: () => void;
}

const FilterChip: React.FC<FilterChipProps> = ({ label, isActive, onClick }) => {
    return (
        <div
            className={`filter-chip ${isActive ? 'active' : ''}`}
            onClick={onClick}
        >
            {label}
        </div>
    );
};

export default FilterChip;