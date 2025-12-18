import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, username } = useAuth();
  const displayName = user?.username ?? username ?? "";
  return (
    <section className="hero">
      <div>
        <h2>
          {isAuthenticated && displayName && (
            <>
              Hola <b>{displayName}</b>{" "}
            </>
          )}
          ¡R3vive tu estilo!
        </h2>
        <p>La comunidad donde la moda nunca muere, evoluciona.</p>
      </div>
      <button onClick={() => navigate("/post")}>Ver Posts</button>
    </section>
  );
};
export default HeroSection;
