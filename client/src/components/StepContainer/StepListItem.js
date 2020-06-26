import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { MdDragHandle } from 'react-icons/md';
import { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar } from '../../actions';
import TaskListItem from './TaskListItem';
import Toolbar from '../Toolbar';
import styles from './StepContainer.module.css';

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);

class StepListItem extends Component {
  renderToolbar() {
    const tools = [
      {
        description: 'Add Step',
        disabled: false,
        icon: 'plus',
        type: 'primary',
        onClick: () => {
          this.props.addStep(this.props.stepIndex);
          this.props.selectStep(this.props.stepSequence + 1, this.props.stepIndex + 1);
          this.props.selectTask(this.props.stepSequence + 1, '', '');
          this.props.selectToolbar(`list-step-${this.props.stepSequence + 1}`);
        },
      },
      {
        description: 'Remove Step',
        disabled: this.props.guide.data.steps.length === 1 ? true : false,
        icon: 'minus',
        type: 'danger',
        onClick: () => {
          this.props.deleteStep(this.props.stepIndex);
          this.props.selectStep('', '');
          this.props.selectTask('', '', '');
          this.props.selectToolbar('');
        },
      },
      {
        description: 'Add Task',
        disabled: this.props.tasks.length > 0,
        icon: 'cluster',
        onClick: () => this.props.addTask(this.props.stepSequence, 0),
      },
    ];
    return <Toolbar tools={tools} />;
  }

  render() {
    return (
      <div className={styles.StepListItemContainer}>
        <>
          {this.props.guide.data.steps.length > 1 && (this.props.mode === 'CREATE' || this.props.isModifying) && (
            <div className={styles.DragIconContainer}>
              <DragHandle />
            </div>
          )}
          <div
            className={`${styles.StepTitleContainer} ${this.props.selected_step.sequence === this.props.stepSequence ? styles.ActiveStepContainer : ''}`}
            onClick={() => {
              this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
              this.props.selectTask(this.props.stepSequence, '', '');
              this.props.selectToolbar(`list-step-${this.props.stepSequence}`);
            }}
          >
            <h3 className={this.props.selected_step.sequence === this.props.stepSequence ? styles.ActiveStepTitle : ''}>{this.props.stepSequence}. {this.props.title}</h3>
          </div>
          {this.props.tasks.map(({ is_mandatory, sequence, title }, index) => (
            <TaskListItem
              isMandatory={is_mandatory}
              isModifying={this.props.isModifying}
              key={sequence}
              mode={this.props.mode}
              stepIndex={this.props.stepIndex}
              stepSequence={this.props.stepSequence}
              taskIndex={index}
              taskSequence={sequence}
              title={title}
            />
          ))}
        </>
        {(this.props.selected_toolbar === `list-step-${this.props.stepSequence}` && (this.props.mode === 'CREATE' || this.props.isModifying)) && this.renderToolbar()}
      </div>
    );
  }
}

function mapStateToProps({ guide, selected_step, selected_toolbar }) {
  return {
    guide,
    selected_step,
    selected_toolbar
  };
};

export default compose(
  connect(mapStateToProps, { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar }),
  SortableElement
)(StepListItem);