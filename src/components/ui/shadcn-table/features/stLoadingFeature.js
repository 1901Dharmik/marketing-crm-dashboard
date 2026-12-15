export const stLoadingFeature = {
  // Every slice needs a key here, `undefined` included: core builds an atom
  // only for the keys of the initial state, and the controlled `state` reaches
  // `table.state` through that atom.
  getInitialState: (initialState) => ({
    isLoading: false,
    isSaving: false,
    showLoadingOverlay: undefined,
    showProgressBars: undefined,
    showSkeletons: undefined,
    ...initialState,
  }),
};
