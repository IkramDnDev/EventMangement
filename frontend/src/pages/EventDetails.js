import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { FaClock } from 'react-icons/fa';

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const Container = styled.div`
  margin-top: 60px;
  padding: 20px;
  max-width: 800px;
  margin: 60px auto;
  background: linear-gradient(135deg, #f9f9f9 0%, #ece9e6 100%);
  border-radius: 15px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  animation: ${fadeIn} 0.5s ease-in-out;
`;

const Title = styled.h1`
  font-size: 2.5em;
  margin-bottom: 20px;
  color: #2c3e50;
  text-align: center;
  font-family: 'Montserrat', sans-serif;
  letter-spacing: 1.5px;
`;

const Description = styled.p`
  font-size: 1.2em;
  margin-bottom: 20px;
  color: #34495e;
  line-height: 1.6;
  font-family: 'Roboto', sans-serif;
`;

const DateContainer = styled.div`
  margin-bottom: 20px;
  font-size: 1.1em;
  color: #7f8c8d;
  display: flex;
  align-items: center;
  font-family: 'Roboto', sans-serif;

  svg {
    margin-right: 10px;
  }
`;

const Error = styled.p`
  color: #e74c3c;
  text-align: center;
  font-size: 1.2em;
  font-family: 'Roboto', sans-serif;
`;

const Loading = styled.p`
  font-size: 1.5em;
  color: #2c3e50;
  text-align: center;
  font-family: 'Roboto', sans-serif;
`;

function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchEvent = async () => {
      try {
        const response = await fetch(`http://localhost:5000/events/${id}`);
        if (!response.ok) {
          throw new Error('Event not found');
        }
        const data = await response.json();
        if (isMounted) {
          setEvent(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(error.message);
        }
        console.error('Error fetching event:', error);
      }
    };

    fetchEvent();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (error) {
    return <Error>{error}</Error>;
  }

  if (!event) {
    return <Loading>Loading...</Loading>;
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return isNaN(date) ? 'Invalid Date' : date.toLocaleString();
  };

  return (
    <Container>
      <Title>{event.title}</Title>
      <Description>{event.description}</Description>
      <DateContainer>
        <FaClock />
        Start: {formatDate(event.start_time)}
      </DateContainer>
      <DateContainer>
        <FaClock />
        End: {formatDate(event.end_time)}
      </DateContainer>
    </Container>
  );
}

export default EventDetail;
