import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import * as AddressController from './address.controller';

const router = Router();
router.use(authenticate);

router.get('/', AddressController.listMyAddresses);
router.post('/', AddressController.createAddress);
router.patch('/:id', AddressController.updateAddress);
router.delete('/:id', AddressController.deleteAddress);
router.patch('/:id/default', AddressController.setDefaultAddress);

export default router;
