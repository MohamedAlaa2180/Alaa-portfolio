import { createContext, useContext } from 'react';

// App-wide UI actions (CV modal...) shared between the header, hero, contact and chat.
export const UiContext = createContext({ openCv: () => {} });

export const useUi = () => useContext(UiContext);
