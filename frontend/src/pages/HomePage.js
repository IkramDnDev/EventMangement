// HomePage.js
import React from 'react';
import styled from 'styled-components';
import Calendar from '../components/Calendar';

const PageContainer = styled.div`
  width: 100%;
  overflow-x: hidden;
`;

function HomePage() {
  return (
    <PageContainer>
      <Calendar />
    </PageContainer>
  );
}

export default HomePage;
