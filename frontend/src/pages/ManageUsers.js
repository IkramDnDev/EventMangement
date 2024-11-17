import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Modal from 'react-modal';

Modal.setAppElement('#root');

const Container = styled.div`
  margin-top: 60px;
  padding: 20px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
`;

const TableHead = styled.thead`
  background-color: #f5f5f5;
`;

const TableHeader = styled.th`
  padding: 10px;
  border: 1px solid #ddd;
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background-color: #f9f9f9;
  }
`;

const TableCell = styled.td`
  padding: 10px;
  border: 1px solid #ddd;
`;

const ActionButton = styled.button`
  padding: 5px 10px;
  margin-right: 5px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: white;

  &.edit {
    background-color: #4caf50;
  }

  &.delete {
    background-color: #f44336;
  }
`;

const ActionCell = styled(TableCell)`
  display: flex;
  justify-content: center;
  align-items: center;
`;

const ModalHeader = styled.h2`
  margin-top: 0;
`;

const FormGroup = styled.div`
  margin-bottom: 15px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
`;

const Input = styled.input`
  width: calc(100% - 10px);
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
`;

const Button = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-left: 10px;

  &.close {
    background-color: #f44336;
    color: white;
  }

  &.save {
    background-color: #4caf50;
    color: white;
  }
`;

const customModalStyles = {
  content: {
    background: 'white',
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
    padding: '20px',
    borderRadius: '10px',
    width: '500px',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
};

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('http://localhost:5000/users'); // Remplacez par l'URL de votre API
        const data = await response.json();
        setUsers(data);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
  }, []);

  const openModal = (user) => {
    if (user) {
      setSelectedUser(user);
      setUsername(user.username);
      setEmail(user.email);
      setRole(user.role);
      setModalIsOpen(true);
    }
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setUsername("");
    setEmail("");
    setRole("");
    setSelectedUser(null);
  };

  const updateUser = async (user) => {
    try {
      const response = await fetch(`http://localhost:5000/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user),
      });

      if (!response.ok) {
        throw new Error('Failed to update user');
      }

      const updatedUser = await response.json();
      setUsers((prevUsers) =>
        prevUsers.map((usr) => (usr.id === updatedUser.id ? updatedUser : usr))
      );
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleUserSubmit = (e) => {
    e.preventDefault();

    if (!username || !email || !role) {
      console.error('Tous les champs doivent être remplis');
      return;
    }

    const user = {
      id: selectedUser.id,
      username,
      email,
      role,
    };

    updateUser(user);
    closeModal();
  };

  const handleUserDelete = async (userId) => {
    try {
      const response = await fetch(`http://localhost:5000/users/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete user');
      }

      const result = await response.json();
      console.log(result.message);
      setUsers(users.filter(user => user.id !== userId));
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  return (
    <Container>
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader>Username</TableHeader>
            <TableHeader>Email</TableHeader>
            <TableHeader>Role</TableHeader>
            <TableHeader>Actions</TableHeader>
          </TableRow>
        </TableHead>
        <tbody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.username}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.role}</TableCell>
              <ActionCell>
                <ActionButton className="edit" onClick={() => openModal(user)}>Edit</ActionButton>
                <ActionButton className="delete" onClick={() => handleUserDelete(user.id)}>Delete</ActionButton>
              </ActionCell>
            </TableRow>
          ))}
        </tbody>
      </Table>

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        style={customModalStyles}
      >
        <ModalHeader>Edit User</ModalHeader>
        <form onSubmit={handleUserSubmit}>
          <FormGroup>
            <Label>Username</Label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label>Role</Label>
            <Input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            />
          </FormGroup>
          <ButtonGroup>
            <Button type="button" className="close" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" className="save">
              Save
            </Button>
          </ButtonGroup>
        </form>
      </Modal>
    </Container>
  );
};

export default ManageUsers;
