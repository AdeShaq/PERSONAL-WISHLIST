import React, { useState, useEffect, useRef } from 'react';
import { WishlistItem } from '../types';
import { gsap } from 'gsap';

// The data needed to create or update an item.
type ItemFormData = Omit<WishlistItem, 'id' | 'priceUsd'>;

interface ItemFormModalProps {
  onClose: () => void;
  onSave: (item: ItemFormData, id?: number) => void;
  itemToEdit?: WishlistItem | null;
}

const ItemFormModal: React.FC<ItemFormModalProps> = ({ onClose, onSave, itemToEdit }) => {
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        image: '',
        description: '',
        jijiUrl: '',
        resellerName: '',
        resellerUrl: '',
    });
    
    const modalRef = useRef<HTMLDivElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);
    
    const isEditMode = itemToEdit != null;

    useEffect(() => {
        if (isEditMode) {
            setFormData({
                name: itemToEdit.name,
                price: String(itemToEdit.priceNgn),
                image: itemToEdit.image,
                description: itemToEdit.description,
                jijiUrl: itemToEdit.jijiUrl,
                resellerName: itemToEdit.resellerName,
                resellerUrl: itemToEdit.resellerUrl,
            });
        }
    }, [itemToEdit, isEditMode]);

    useEffect(() => {
        gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
        gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
    }, []);

    const handleClose = () => {
        gsap.to([modalRef.current, backdropRef.current], { 
            opacity: 0, 
            duration: 0.2, 
            onComplete: onClose 
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const priceNgn = parseInt(formData.price.replace(/[^0-9]/g, ''), 10);
        if (formData.name && priceNgn > 0) {
            const itemData: ItemFormData = {
                name: formData.name,
                price: `₦${priceNgn.toLocaleString()}`,
                priceNgn,
                image: formData.image || `https://placehold.co/400x300/374151/ffffff?text=${encodeURIComponent(formData.name)}`,
                description: formData.description,
                jijiUrl: formData.jijiUrl,
                resellerName: formData.resellerName,
                resellerUrl: formData.resellerUrl,
            };
            onSave(itemData, isEditMode ? itemToEdit.id : undefined);
            handleClose();
        } else {
            alert('Please provide at least a name and a valid price.');
        }
    };
    
    const renderInput = (name: keyof typeof formData, label: string, placeholder: string, type: string = 'text', required = false) => (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}{required && ' *'}</label>
            <input
                type={type}
                id={name}
                name={name}
                value={formData[name]}
                onChange={handleChange}
                placeholder={placeholder}
                required={required}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 px-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
            />
        </div>
    );

    return (
        <div
          ref={backdropRef}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-form-modal-title"
        >
          <div
            ref={modalRef}
            className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                <h2 id="item-form-modal-title" className="text-xl font-bold text-white">
                    {isEditMode ? 'Edit Wishlist Item' : 'Add New Wishlist Item'}
                </h2>
                <button
                    onClick={handleClose}
                    className="text-gray-400 hover:text-white transition"
                    aria-label="Close modal"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
                {renderInput('name', 'Item Name', 'e.g., Macbook Pro', 'text', true)}
                {renderInput('price', 'Price (NGN)', 'e.g., 1400000', 'number', true)}
                {renderInput('image', 'Image URL', 'https://example.com/image.png')}
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Why do you want this item?"
                        rows={3}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 px-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                    ></textarea>
                </div>
                {renderInput('jijiUrl', 'Jiji URL', 'https://jiji.ng/link-to-product')}
                {renderInput('resellerName', 'Reseller Name', 'e.g., Mac Center')}
                {renderInput('resellerUrl', 'Reseller URL', 'https://maccenter.com.ng')}
                <div className="pt-4 flex justify-end gap-3">
                    <button type="button" onClick={handleClose} className="bg-gray-600 text-white font-bold py-2 px-5 rounded-lg hover:bg-gray-500 transition-colors duration-300">
                        Cancel
                    </button>
                    <button type="submit" className="bg-indigo-500 text-white font-bold py-2 px-5 rounded-lg hover:bg-indigo-600 transition-colors duration-300">
                        {isEditMode ? 'Update Item' : 'Save Item'}
                    </button>
                </div>
            </form>
          </div>
        </div>
    );
};

export default ItemFormModal;
