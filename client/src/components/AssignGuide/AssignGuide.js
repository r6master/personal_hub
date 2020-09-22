import React, { Component } from 'react';
import requireAdmin from '../../utils/requireAdmin';

class AssignGuide extends Component {
  render() {
    return <h1>Assign Guide</h1>;
  }
}

export default requireAdmin(AssignGuide);
