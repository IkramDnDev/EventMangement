import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import styled from "styled-components";
import Modal from "react-modal";
import { useAuth } from '../context/AuthContext';
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

Modal.setAppElement('#root');

const CalendarContainer = styled.div`
  margin-top: 60px;
  padding: 20px;
`;

const StyledCalendarContainer = styled.div`
  .fc-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .fc-button {
    background-color: #a3de83;
    border: none;
    color: white;
    padding: 10px 20px;
    font-size: 14px;
    cursor: pointer;
    border-radius: 4px;
    margin: 0 5px;
    transition: background-color 0.3s ease;
  }

  .fc-button:hover {
    background-color: #81c784;
  }

  .fc-button-primary {
    background-color: #a3de83;
  }

  .fc-button-primary:hover {
    background-color: #81c784;
  }

  .fc-event {
    cursor: pointer;
  }

`;  

const StyledCalendar = styled(FullCalendar)`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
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
    opacity: '1',
    zIndex: '1000',
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: '999',
  },
};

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

  &.view {
    background-color: #1F3A93;
    color: white;
  }

  &.edit {
    background-color: #7F8C8D;
    color: white;
  }
  
  &.participate {
    background-color: #4CAF50;
    color: white;
  }
    &.list {
    background-color: #3498DB;
    color: white;
  }  
`;



const ConfirmDialog = ({ isOpen, onRequestClose, onView, onEdit, onParticipate, onListParticipants, isCreator }) => (
  <Modal isOpen={isOpen} onRequestClose={onRequestClose} style={customModalStyles}>
    <ModalHeader>Please choose an action</ModalHeader>
    <ButtonGroup>
      <Button className="view" onClick={onView}>View</Button>
      {isCreator && <Button className="edit" onClick={onEdit}>Edit</Button>}
      {!isCreator && <Button className="participate" onClick={onParticipate}>Participate</Button>}
      {isCreator && <Button className="list" onClick={onListParticipants}>List of participants</Button>}
    </ButtonGroup>
  </Modal>
);



function Calendar() {
  const { user } = useAuth(); // Get the logged-in user
  const navigate = useNavigate(); // Hook for redirection
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [confirmDialogIsOpen, setConfirmDialogIsOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('http://localhost:5000/events'); 
        const data = await response.json();
        console.log('Fetched events:', data);  // Log fetched events
        setEvents(data);
      } catch (error) {
        console.error('Error fetching events:', error);
      }
    };
  
    fetchEvents();
  }, []);
  
  const openModal = (date) => {
    setStartDate(date);
    setEndDate(date);
    setSelectedEvent(null);
    setEventTitle("");
    setEventDescription("");
    setModalIsOpen(true);
  };
  
  const openEditModal = () => {
    if (selectedEvent && selectedEvent.user_id === user.id) {
      setEventTitle(selectedEvent.title);
      setEventDescription(selectedEvent.description);
      setStartDate(selectedEvent.start_time);
      setEndDate(selectedEvent.end_time);
      setModalIsOpen(true);
      setConfirmDialogIsOpen(false); // Close the confirm dialog when editing
    } else {
      console.error('Unauthorized edit attempt');
    }
  };
  
  const closeModal = () => {
    setModalIsOpen(false);
    setEventTitle("");
    setEventDescription("");
    setStartDate("");
    setEndDate("");
    setSelectedEvent(null);
  };
  

  const getTotalHoursForDay = (events, date) => {
    const dateStart = new Date(date);
    const dateEnd = new Date(date);
    dateEnd.setHours(23, 59, 59, 999);

    return events.reduce((total, event) => {
      const eventStart = new Date(event.start_time);
      const eventEnd = new Date(event.end_time);

      if (eventStart >= dateStart && eventStart <= dateEnd) {
        const duration = (eventEnd - eventStart) / (1000 * 60 * 60); // Convert to hours
        return total + duration;
      }
      return total;
    }, 0);
  };


  const getTotalHoursForWeek = (events, date) => {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return events.reduce((total, event) => {
      const eventStart = new Date(event.start_time);
      const eventEnd = new Date(event.end_time);

      if (eventStart >= startOfWeek && eventStart <= endOfWeek) {
        const duration = (eventEnd - eventStart) / (1000 * 60 * 60); // Convert to hours
        return total + duration;
      }
      return total;
    }, 0);
  };

  const saveEvent = async (event) => {
    const start = new Date(event.start_time);
    const end = new Date(event.end_time);
    const duration = (end - start) / (1000 * 60 * 60); // Convert to hours

    const userEvents = events.filter(e => e.user_id === user.id);
    const totalHoursForDay = getTotalHoursForDay(userEvents, start);
    const totalHoursForWeek = getTotalHoursForWeek(userEvents, start);

    if (totalHoursForDay + duration > 2) {
      toast.error("You cannot create events exceeding 2 hours per day.");
      return;
    }

    if (totalHoursForWeek + duration > 4) {
      toast.error("You cannot create events exceeding 4 hours per week.");
      return;
    }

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
          end_time: event.end_time
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save event');
      }

      const savedEvent = await response.json();
      setEvents([...events, savedEvent]);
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
          end_time: event.end_time
        }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to update event');
      }
  
      const updatedEvent = await response.json();
      console.log('Event updated:', updatedEvent);
  
      setEvents((prevEvents) =>
        prevEvents.map((evt) => (evt.id === updatedEvent.id ? updatedEvent : evt))
      );
    } catch (error) {
      console.error('Error updating event:', error);
    }
  };
  
  const handleEventSubmit = (e) => {
    e.preventDefault();
    
    // Vérification des champs avant de continuer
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
  
  const handleEventClick = (info) => {
    const originalId = info.event.extendedProps.originalId;
    const clickedEvent = events.find(event => event.id === originalId);
    if (clickedEvent) {
      setSelectedEvent(clickedEvent);
      console.log('Selected event:', clickedEvent);
      setConfirmDialogIsOpen(true);
    } else {
      console.log('Event not found in events array');
    }
  };
  
  const handleViewEvent = () => {
    if (!selectedEvent) {
      console.log('No selected event'); 
      return;
    }

    console.log('Viewing event:', selectedEvent);  // Log event being viewed
    navigate(`/event/${selectedEvent.id}`);
  };

  const handleEventParticipation = async () => {
    try {
      console.log('Participating in event with:', { username: user.username, email: user.email });
      const response = await fetch(`http://localhost:5000/events/${selectedEvent.id}/participate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: user.username,
          email: user.email,
        }),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to participate in event');
      }
  
      toast.success('Successfully participated in the event');
      setConfirmDialogIsOpen(false);
    } catch (error) {
      console.error('Error participating in event:', error);
      toast.error('Failed to participate in the event');
    }
  };
  

 const handleListParticipants = () => {
    navigate(`/participants/${selectedEvent.id}`);
  };
  

  return (
    <CalendarContainer>
      <StyledCalendarContainer>
        <StyledCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView={"dayGridMonth"}
          headerToolbar={{
            start: "today prev,next",
            center: "title",
            end: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          height={"80vh"}
          dateClick={(info) => openModal(info.dateStr)}
          eventClick={handleEventClick}
          events={events.map(event => ({
            title: event.title,
            start: event.start_time,
            end: event.end_time,
            description: event.description,
            id: event.id, 
            extendedProps: {
              originalId: event.id, 
            },
          }))}
        />
      </StyledCalendarContainer>
      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        style={customModalStyles}
        contentLabel="Add Event"
      >
        <ModalHeader>Add event</ModalHeader>
        <form onSubmit={handleEventSubmit}>
          <FormGroup>
            <Label htmlFor="eventTitle">Title</Label>
            <Input
              type="text"
              id="eventTitle"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="eventDescription">Description</Label>
            <TextArea
              id="eventDescription"
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="startDate">Start date</Label>
            <Input
              type="datetime-local"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="endDate">End date</Label>
            <Input
              type="datetime-local"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </FormGroup>
          <ButtonGroup>
            <Button type="button" className="close" onClick={closeModal}>Cancel</Button>
            <Button type="submit" className="save">Add</Button>
          </ButtonGroup>
        </form>
      </Modal>
      <ConfirmDialog
          isOpen={confirmDialogIsOpen}
          onRequestClose={() => setConfirmDialogIsOpen(false)}
          onView={handleViewEvent}
          onEdit={openEditModal}
          onParticipate={handleEventParticipation}
          onListParticipants={handleListParticipants}
          isCreator={selectedEvent && selectedEvent.user_id === user.id}
        />
      <ToastContainer />
    </CalendarContainer>
  );
}

export default Calendar;
