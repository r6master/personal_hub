import { createSelector } from 'reselect';

const getSteps = state => state.guide.data.steps;
const getSelectedStep = state => state.selected_step.sequence;

export const getSelectedStepState = createSelector([getSteps, getSelectedStep], (steps, sequence) =>
    steps.find(step => step.sequence === sequence),
);
