import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Modal from 'react-modal';
import { useAuth } from '../context/AuthContext';

Modal.setAppElement('#root');

const Container = styled.div`
  margin-top: 60px;
  padding: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const SearchContainer = styled.div`
  position: relative;
  width: 300px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 10px 10px 10px 40px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
`;

const SearchIcon = styled.span`
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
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
  margin: 5px;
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

const TextArea = styled.textarea`
  width: calc(100% - 10px);
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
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

const AddEventButton = styled(Button)`
  background-color: #A3DE83;

  &:hover {
    background-color: #C9F7BE;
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

function ManageEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('http://localhost:5000/events');
        const data = await response.json();
        setEvents(data);
        setFilteredEvents(data);
      } catch (error) {
        console.error('Error fetching events:', error);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    setFilteredEvents(
      events.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, events]);

  const openModal = (event) => {
    if (event) {
      setSelectedEvent(event);
      setEventTitle(event.title);
      setEventDescription(event.description);
      setStartDate(event.start_time);
      setEndDate(event.end_time);
    } else {
      setSelectedEvent(null);
      setEventTitle("");
      setEventDescription("");
      setStartDate("");
      setEndDate("");
    }
    setModalIsOpen(true);
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setEventTitle("");
    setEventDescription("");
    setStartDate("");
    setEndDate("");
    setSelectedEvent(null);
  };

  const saveEvent = async (event) => {
    try {
      const response = await fetch('http://localhost:5000/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          title: event.title,
          description: event.description,
          start_time: event.start_time,
          end_time: event.end_time,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save event');
      }

      const savedEvent = await response.json();
      setEvents([...events, savedEvent]);
      setFilteredEvents([...events, savedEvent]);
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  const updateEvent = async (event) => {
    try {
      const response = await fetch(`http://localhost:5000/events/${event.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          title: event.title,
          description: event.description,
          start_time: event.start_time,
          end_time: event.end_time,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update event');
      }

      const updatedEvent = await response.json();
      setEvents((prevEvents) =>
        prevEvents.map((evt) => (evt.id === updatedEvent.id ? updatedEvent : evt))
      );
      setFilteredEvents((prevEvents) =>
        prevEvents.map((evt) => (evt.id === updatedEvent.id ? updatedEvent : evt))
      );
    } catch (error) {
      console.error('Error updating event:', error);
    }
  };

  const handleEventSubmit = (e) => {
    e.preventDefault();

    if (!eventTitle || !eventDescription || !startDate || !endDate) {
      console.error('Tous les champs doivent être remplis');
      return;
    }

    const event = {
      user_id: user.id,
      title: eventTitle,
      description: eventDescription,
      start_time: startDate,
      end_time: endDate,
    };

    if (selectedEvent) {
      event.id = selectedEvent.id;
      updateEvent(event);
    } else {
      saveEvent(event);
    }

    closeModal();
  };

  const handleEventDelete = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/events/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete event');
      }

      setEvents(events.filter((event) => event.id !== id));
      setFilteredEvents(events.filter((event) => event.id !== id));
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  return (
    <Container>
      <Header>
        <AddEventButton onClick={() => openModal(null)}>Add event</AddEventButton>
        <SearchContainer>
          <SearchIcon>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              className="bi bi-search"
              viewBox="0 0 16 16"
            >
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.415l-3.85-3.85a1.007 1.007 0 0 0-.115-.098zm-5.442 1.101a5.5 5.5 0 1 1 0-11 5.5 5.5 0 0 1 0 11z" />
            </svg>
          </SearchIcon>
          <SearchInput
            type="text"
            placeholder="Rechercher des événements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchContainer>
      </Header>
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader>Title</TableHeader>
            <TableHeader>Description</TableHeader>
            <TableHeader>creator</TableHeader>
            <TableHeader>Start date</TableHeader>
            <TableHeader>End date</TableHeader>
            <TableHeader>Actions</TableHeader>
          </TableRow>
        </TableHead>
        <tbody>
          {filteredEvents.map((event) => (
            <TableRow key={event.id}>
              <TableCell>{event.title}</TableCell>
              <TableCell>{event.description}</TableCell>
              <TableCell>{event.creator_username}</TableCell>
              <TableCell>{new Date(event.start_time).toLocaleString()}</TableCell>
              <TableCell>{new Date(event.end_time).toLocaleString()}</TableCell>
              <ActionCell>
                <ActionButton className="edit" onClick={() => openModal(event)}>Edit</ActionButton>
                <ActionButton className="delete" onClick={() => handleEventDelete(event.id)}>Delete</ActionButton>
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
        <ModalHeader>{selectedEvent ? "Modifier l'événement" : "Ajouter un événement"}</ModalHeader>
        <form onSubmit={handleEventSubmit}>
          <FormGroup>
            <Label>Title</Label>
            <Input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label>Description</Label>
            <TextArea
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label>Start date</Label>
            <Input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label>End date</Label>
            <Input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </FormGroup>
          <ButtonGroup>
            <Button type="button" className="close" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" className="save">
              {selectedEvent ? "Save" : "Add"}
            </Button>
          </ButtonGroup>
        </form>
      </Modal>
    </Container>
  );
}

export default ManageEvents;
