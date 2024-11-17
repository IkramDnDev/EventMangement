import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import { FaTrash } from 'react-icons/fa';

const NavbarHeight = '60px'; // Ajustez cette valeur en fonction de la hauteur réelle de votre navbar

const ParticipantsContainer = styled.div`
  padding: 20px;
  margin-top: ${NavbarHeight};
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const Title = styled.h2`
  margin: 0;
`;

const AddParticipantButton = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background-color: #A3DE83;
  color: black;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: #C9F7BE;
  }
`;

const SubmitButton = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background-color: #3498DB;
  color: white;
  transition: background-color 0.3s ease;
  margin-right: 10px;

  &:hover {
    background-color: #2980b9;
  }
`;

const CancelButton = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background-color: #E74C3C;
  color: white;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: #C0392B;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  background-color: #fff;
`;

const TableHead = styled.thead`
  background-color: #f2f2f2;
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background-color: #f9f9f9;
  }
`;

const TableCell = styled.td`
  padding: 10px;
  border: 1px solid #ddd;
  text-align: left;
  vertical-align: middle;
`;

const CenteredTableCell = styled(TableCell)`
  text-align: center;
`;

const DeleteButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #E74C3C;
  font-size: 1.2em;

  &:hover {
    color: #C0392B;
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
`;

const ModalContent = styled.div`
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  width: 300px;
`;

const Input = styled.input`
  width: calc(100% - 20px);
  padding: 10px;
  margin-bottom: 10px;
  border-radius: 4px;
  border: 1px solid #ddd;
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: space-between;
`;

function ParticipantsPage() {
  const { id } = useParams();
  const [participants, setParticipants] = useState([]);
  const [eventName, setEventName] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const response = await fetch(`http://localhost:5000/events/${id}/participants`);
        const data = await response.json();
        setParticipants(data);
      } catch (error) {
        console.error('Error fetching participants:', error);
      }
    };

    const fetchEventDetails = async () => {
      try {
        const response = await fetch(`http://localhost:5000/events/${id}`);
        const data = await response.json();
        console.log('Fetched event details:', data);
        setEventName(data.title);
      } catch (error) {
        console.error('Error fetching event details:', error);
      }
    };

    fetchParticipants();
    fetchEventDetails();
  }, [id]);

  const handleAddParticipant = async () => {
    try {
      const response = await fetch(`http://localhost:5000/events/${id}/participate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email }),
      });

      if (!response.ok) {
        throw new Error('Failed to add participant');
      }

      const newParticipant = await response.json();
      setParticipants([...participants, newParticipant]);
      closeModal();
    } catch (error) {
      console.error('Error adding participant:', error);
    }
  };

  const handleDeleteParticipant = async (participantId) => {
    try {
      const response = await fetch(`http://localhost:5000/events/${id}/participants/${participantId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete participant');
      }

      setParticipants(participants.filter(participant => participant.id !== participantId));
    } catch (error) {
      console.error('Error deleting participant:', error);
    }
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    setIsModalOpen(false);
    setUsername('');
    setEmail('');
  };

  return (
    <ParticipantsContainer>
      <Header>
        <Title>Participants for Event: {eventName}</Title>
        <AddParticipantButton onClick={openModal}>Add Participant</AddParticipantButton>
      </Header>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Username</TableCell>
            <TableCell>Email</TableCell>
            <CenteredTableCell>Action</CenteredTableCell>
          </TableRow>
        </TableHead>
        <tbody>
          {participants.map((participant) => (
            <TableRow key={participant.id}>
              <TableCell>{participant.username}</TableCell>
              <TableCell>{participant.email}</TableCell>
              <CenteredTableCell>
                <DeleteButton onClick={() => handleDeleteParticipant(participant.id)}>
                  <FaTrash />
                </DeleteButton>
              </CenteredTableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>

      {isModalOpen && (
        <Modal>
          <ModalContent>
            <h3>Add Participant</h3>
            <Input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <ButtonContainer>
              <SubmitButton onClick={handleAddParticipant}>Submit</SubmitButton>
              <CancelButton onClick={closeModal}>Cancel</CancelButton>
            </ButtonContainer>
          </ModalContent>
        </Modal>
      )}
    </ParticipantsContainer>
  );
}

export default ParticipantsPage;
