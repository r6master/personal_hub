import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card } from 'antd';
import { addStep, addTask, deleteStep, deleteTask, selectStep } from '../../actions';

class Toolbar extends Component {
  renderListStepBtns() {
    return (
      <>
        <Button
          icon='plus'
          shape='circle'
          size='small'
          type='primary'
          onClick={() => {
            this.props.addStep(this.props.selected_step.index);
            this.props.selectStep(this.props.selected_step.sequence + 1, this.props.selected_step.index + 1);
          }}
        />
        <Button
          icon='minus'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => {
            this.props.deleteStep(this.props.selected_step.index);
            this.props.selectStep('', '');
          }}
        />
        <Button
          icon='cluster'
          shape='circle'
          size='small'
          onClick={() => {
            this.props.addTask(this.props.selected_step.sequence, 0);
          }}
        />
      </>
    );
  }

  renderListTaskBtns() {
    return (
      <>
        <Button
          icon='plus'
          shape='circle'
          size='small'
          type='primary'
          onClick={() => {
            this.props.addTask(this.props.selected_step.sequence, this.props.selected_task.sequence);
          }}
        />
        <Button
          icon='minus'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => {
            this.props.deleteTask(this.props.selected_step.sequence, this.props.selected_task.index);
          }}
        />
      </>
    );
  }

  render() {
    return (
      <Card size='small'>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {this.props.selected_toolbar === 'list-step' && this.renderListStepBtns()}
          {this.props.selected_toolbar === 'list-task' && this.renderListTaskBtns()}
        </div>
      </Card>
    );
  }
}

function mapStateToProps({ selected_step, selected_task, selected_toolbar }) {
  return {
    selected_step,
    selected_task,
    selected_toolbar
  };
};

export default connect(mapStateToProps, { addStep, addTask, deleteStep, deleteTask, selectStep })(Toolbar);