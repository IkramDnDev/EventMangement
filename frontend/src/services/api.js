import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000'; 

export const getUserCount = async () => {
  return await axios.get(`${API_BASE_URL}/users/count`);
};

export const getEventCount = async () => {
  return await axios.get(`${API_BASE_URL}/events/count`);
};

export const getUserGrowth = async () => {
  return await axios.get(`${API_BASE_URL}/users/growth`);
};

export const getEventParticipation = async () => {
  return await axios.get(`${API_BASE_URL}/events/participation`);
};

export const getRecentActivities = async () => {
  return await axios.get(`${API_BASE_URL}/activities/recent`);
};

export const getAlerts = async () => {
  return await axios.get(`${API_BASE_URL}/alerts`);
};
