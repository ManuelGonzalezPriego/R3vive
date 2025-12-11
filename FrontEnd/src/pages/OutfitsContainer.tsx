import React from 'react';
import { NavLink } from 'react-router-dom';
import OutfitsFeed from './OutfitsFeed';

const OutfitsContainer: React.FC = () => {
    return (
        <div id="outfits-page-container" className="container">

            {/* Botón para subir un nuevo outfit que lleva a la ruta protegida */}
            <div style={{ padding: '20px 0', textAlign: 'right' }}>
                <NavLink
                    to="/add-new-outfit"
                    style={{ textDecoration: 'none' }}
                >

                    <button className="btn-primary">
                        + Subir Nuevo Outfit
                    </button>
                </NavLink>
            </div>

            {/* Renderizar el feed de outfits ficticios / de la comunidad */}
            <OutfitsFeed />
        </div>
    );
};

export default OutfitsContainer;