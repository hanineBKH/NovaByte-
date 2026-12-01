import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

// react-router a besoin de TextEncoder, absent de jsdom
Object.assign(global, { TextEncoder, TextDecoder });
