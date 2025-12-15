import React, { useEffect, useState } from 'react'; // Importar hooks
import { useNavigate, useParams } from 'react-router-dom';
import { GarmentService } from '../services/garmentService';
import { UserService } from '../services/userService';
import type { Garment } from '../models/garment/garment.model';
import type { UserContextDTO } from '../models/user/user.model';
// Asumo que tienes una interfaz Garment, si no, usa any temporalmente
// import type { Garment } from '../models/garment/garment.model'; 

const OutfitDetail: React.FC = () => { // YA NO ES ASYNC
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    // 1. Estados para guardar los datos cuando lleguen
    const [item, setItem] = useState<Garment>(); // Cambia 'any' por tu tipo Garment
    const [seller, setSeller] = useState<UserContextDTO>();
    const [loading, setLoading] = useState<boolean>(true); // Estado de carga

    // 2. UseEffect para hacer la petición al cargar el componente
    useEffect(() => {
        const fetchData = async () => {
            try {
                if (!id) return;
                const itemId = parseInt(id);

                // Obtener item
                // Nota: Asumo que getOneById devuelve una Promesa. Si no, quita el await.
                const fetchedItem = await GarmentService.getOneById(itemId);
                setItem(fetchedItem);

                // Si existe el item, buscar al vendedor
                if (fetchedItem) {
                    const fetchedSeller = await UserService.getOneById(fetchedItem.userId);
                    setSeller(fetchedSeller);
                }
            } catch (error) {
                console.error("Error cargando datos:", error);
            } finally {
                // Termina de cargar haya éxito o error
                setLoading(false);
            }
        };

        fetchData();
    }, [id]); // Se ejecuta cada vez que cambia el ID

    // 3. Renderizado condicional: Cargando
    if (loading) {
        return <div style={{ padding: '50px', textAlign: 'center' }}>Cargando...</div>;
    }

    // 4. Renderizado condicional: No encontrado
    if (!item) {
        return (
            <div className="detail-container" style={{ textAlign: 'center', padding: '50px' }}>
                <i className="fas fa-exclamation-triangle" style={{ fontSize: '30px', color: 'var(--accent)' }}></i>
                <h2>Artículo no encontrado</h2>
                <p style={{ marginTop: '10px' }}>El ID {id} no corresponde a ninguna prenda en nuestro catálogo.</p>
                <button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '20px', maxWidth: '200px' }}>Volver al inicio</button>
            </div>
        );
    }

    // Lógica de visualización (ahora sincrónica porque ya tenemos los datos en 'item')
    const displayPrice = item.price === null || item.available // 'available' suele ser booleano, revisa tu lógica original
        ? "Intercambio"
        : `${item.price.toFixed(2)} €`;

    // Revisa tu lógica de 'available'. Normalmente available=true significa que se puede comprar.
    // Tu código original decía: !(await item).available. Ajusta según tu modelo.
    const isPurchasable = item.price !== null && !item.available; 

    return (
        <div id="view-detail">
            {/* Botón Volver */}
            <div
                style={{ marginBottom: '15px', cursor: 'pointer', color: 'var(--text-gray)', fontWeight: 600 }}
                onClick={() => navigate(-1)}
            >
                <i className="fas fa-arrow-left"></i> Volver
            </div>

            <div className="detail-container">
                {/* Columna Izquierda: Imagen del Artículo */}
                <div className="detail-gallery" style={{
                    backgroundImage: `url(http://127.0.0.1:8080${item.imageUrls})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    backgroundColor: 'transparent',
                    display: 'block'
                }}>
                </div>

                {/* Columna Derecha: Información */}
                <div className="detail-info">
                    {/* Datos del Vendedor */}
                    {seller && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                            <div style={{
                                            width: '40px', 
                                            height: '40px', 
                                            borderRadius: '50%', 
                                            // Lógica: Si hay avatar, usa la URL con formato CSS. Si no, usa el color.
                                            background: seller?.avatar 
                                                ? `url(${seller.avatar})` 
                                                : '#0984e3',
                                            // Propiedades extra para que la imagen se vea bien (centrada y cubriendo el círculo)
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            backgroundRepeat: 'no-repeat'
                                        }}/>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '14px' }}>{seller.username || 'Usuario'}</div>
                            </div>
                        </div>
                    )}

                    {/* Título y Descripción */}
                    <h1 style={{ fontSize: '24px', margin: '10px 0 5px' }}>{item.name}</h1>
                    {/* <p style={{ color: 'var(--text-gray)', fontSize: '14px' }}>
                        {seller ? seller.username : 'Vendedor desconocido'}
                    </p> */}

                    {/* Precio */}
                    <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)', margin: '20px 0' }}>{displayPrice}</div>

                    {/* BOTONES ACCIÓN */}
                    <div className="btn-action-group">
                        <button className="btn-full btn-outline" style={{ flex: 1 }} onClick={() => console.log('Solicitar Intercambio')}>
                            <i className="fas fa-sync-alt"></i> Intercambiar
                        </button>

                        {isPurchasable && (
                            <button className="btn-full btn-primary" style={{ flex: 1 }} onClick={() => console.log('Comprar Artículo')}>
                                Comprar
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OutfitDetail;