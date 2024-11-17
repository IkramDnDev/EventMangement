import React from 'react';
import { Link,useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignOutAlt, faUser} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../context/AuthContext';
import logo1337 from '../assets/images/logo1337.png'; // Assurez-vous de mettre le bon chemin vers votre logo

const NavBar = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #000;
  width: 100%;
  position: fixed;
  top: 0;
  left: 0;
  height: 60px; /* Définissez explicitement la hauteur de la barre de navigation */
  box-sizing: border-box;
  z-index: 1000; /* Assurez-vous qu'elle est au-dessus du contenu */
`;

const Logo = styled.img`
  height: 40px;
`;

const LogoLink = styled(Link)` 
  display: flex;
  align-items: center;
  margin-right: auto;
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
`;

const NavLink = styled(Link)`
  margin-right: 20px; /* Ajout de marge à droite */
  text-decoration: none;
  color: #fff;
  font-weight: bold;

  &:hover {
    color: #a3de83; /* Couleur au survol */
  }

  &.active {
    color: #a3de83; /* Couleur pour la page active */
  }
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  color: #fff;
`;

const UserName = styled.span`
  margin-left: 10px;
  font-weight: bold;
`;

const UserIcon = styled(FontAwesomeIcon)`
  margin-right: 10px;
`;

const LogoutIcon = styled(FontAwesomeIcon)`
  margin-left: 20px;
  margin-right: 20px; /* Ajout de marge à droite */
  cursor: pointer;
`;

const NavbarAdmin = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <NavBar>
      <LogoLink to="/admin">
        <Logo src={logo1337} alt="Logo 1337" />
      </LogoLink>
      <NavLinks>
        <NavLink to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>Dashboard</NavLink> 
        <NavLink to="/admin/users" className={location.pathname === '/admin/users' ? 'active' : ''}>Users</NavLink> 
        <NavLink to="/admin/events" className={location.pathname === '/admin/events' ? 'active' : ''}>Events</NavLink> 
        {user && (
          <UserSection>
            <UserName><UserIcon icon={faUser} />{user.username}</UserName> 
            <LogoutIcon icon={faSignOutAlt} onClick={handleLogout} />
          </UserSection>
        )}
      </NavLinks>
    </NavBar>
  );
};

export default NavbarAdmin;
