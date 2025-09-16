
import { configureStore,combineReducers } from '@reduxjs/toolkit';
import employeesReducer from './employees.slice.js';
import storage from 'redux-persist/es/storage/index.js';
import {
  persistReducer,
  persistStore,
  FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER
} from 'redux-persist';
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['employees']
};
const persistedReducer = persistReducer(persistConfig, combineReducers({
  employees: employeesReducer
}));
const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefault) =>
    getDefault({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});
export const persistor = persistStore(store);
export default store;