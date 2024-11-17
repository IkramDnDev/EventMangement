import React, { useEffect, useState } from 'react';
import styled from 'styled-components';

import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { FaUsers, FaCalendarAlt } from 'react-icons/fa';

// Styled components
const Container = styled.div`
  padding: 2rem;
  background-color: #f8f9fa;
`;

const Title = styled.h1`
  text-align: center;
  margin-bottom: 2rem;
  font-size: 2.5rem;
  color: #343a40;
`;

const Section = styled.div`
  margin-bottom: 2rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
`;

const Card = styled.div`
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  margin-bottom: 2rem;
  flex: 1;
  min-width: 300px;
  margin: 1rem;
`;

const CardTitle = styled.h2`
  font-size: 1.5rem;
  margin-bottom: 1rem;
`;

const StatCard = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
`;

const StatIcon = styled.div`
  font-size: 2rem;
  margin-right: 1rem;
  color: #007bff;
`;

const StatText = styled.div`
  font-size: 1.25rem;
  color: #495057;
`;

const List = styled.ul`
  list-style-type: none;
  padding: 0;
`;

const ListItem = styled.li`
  padding: 0.5rem 0;
  border-bottom: 1px solid #e9ecef;

  &:last-child {
    border-bottom: none;
  }
`;

const AdminDashboard = () => {
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalEvents, setTotalEvents] = useState(0);
  const [recentActivities, setRecentActivities] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [userData, setUserData] = useState([]);
  const [eventData, setEventData] = useState([]);

  useEffect(() => {
    // Simulated API call
    const fetchData = () => {
      setTotalUsers(30);
      setTotalEvents(20);
      setUserData([
        { date: '2024-01-01', count: 100 },
        { date: '2024-02-01', count: 200 },
        { date: '2024-03-01', count: 300 },
        { date: '2024-04-01', count: 400 },
        { date: '2024-05-01', count: 500 }
      ]);
      setEventData([
        { date: '2024-01-01', count: 30 },
        { date: '2024-02-01', count: 60 },
        { date: '2024-03-01', count: 90 },
        { date: '2024-04-01', count: 120 },
        { date: '2024-05-01', count: 150 }
      ]);
      setRecentActivities([
        'User JohnDoe created an event.',
        'User JaneSmith registered.',
        'Event "React Conference" was updated.'
      ]);
      setAlerts([
        'Server maintenance at 3:00 AM.',
        'New update available.'
      ]);
    };

    fetchData();
  }, []);

  const pieData = [
    { name: 'Active Users', value: totalUsers },
    { name: 'Inactive Users', value: 1000 - totalUsers },
  ];

  const COLORS = ['#0088FE', '#FF8042'];

  return (
    <Container>
      <Title>Dashboard</Title>
      
      <Section>
        <Card>
          <CardTitle>Statistics</CardTitle>
          <StatCard>
            <StatIcon><FaUsers /></StatIcon>
            <StatText>Total Users: {totalUsers}</StatText>
          </StatCard>
          <StatCard>
            <StatIcon><FaCalendarAlt /></StatIcon>
            <StatText>Total Events: {totalEvents}</StatText>
          </StatCard>
        </Card>
        
        <Card>
          <CardTitle>User Growth</CardTitle>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={userData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#8884d8" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardTitle>Event Participation</CardTitle>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={eventData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardTitle>User Distribution</CardTitle>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} fill="#8884d8" dataKey="value" label>
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </Section>

      <Section>
        <Card>
          <CardTitle>Recent Activity</CardTitle>
          <List>
            {recentActivities.map((activity, index) => (
              <ListItem key={index}>{activity}</ListItem>
            ))}
          </List>
        </Card>
        
        <Card>
          <CardTitle>Alerts</CardTitle>
          <List>
            {alerts.map((alert, index) => (
              <ListItem key={index}>{alert}</ListItem>
            ))}
          </List>
        </Card>
      </Section>
    </Container>
  );
};

export default AdminDashboard;
