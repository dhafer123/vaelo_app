
import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Main App component for the entire dashboard
const App = () => {
    // State to manage the current view: 'dashboard', 'newProject', 'projectSpecs', or 'projectDetails'
    const [view, setView] = useState('dashboard');
    // State to store all projects. Each project is an object.
    const [projects, setProjects] = useState([]);
    // State for project data being created or edited
    const [currentProject, setCurrentProject] = useState({
        id: null,
        projectId: '',
        projectNotes: '',
        projectItems: [],
        projectMilestones: {},
    });

    // New state to manage the selected milestone and action for the cascaded panels
    const [selectedMilestone, setSelectedMilestone] = useState(null);
    const [selectedAction, setSelectedAction] = useState(null);
    
    // State for modal visibility
    const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
    const [isActionModalOpen, setIsActionModalOpen] = useState(false);
    const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
    
    // State for the total hours modal and specs modal
    const [isTotalHoursModalOpen, setIsTotalHoursModalOpen] = useState(false);
    const [isSpecsModalOpen, setIsSpecsModalOpen] = useState(false);
    const [totalHours, setTotalHours] = useState(0);

    // State to hold the item being edited
    const [itemToEdit, setItemToEdit] = useState(null);

    // State to hold the project being viewed
    const [selectedProjectForView, setSelectedProjectForView] = useState(null);

    //palettte de couleur
    const colors = {
        darkBlue: '#4E6B7C',
        green: '#82E600',
        gray: '#DADADA',
        white: '#FFFFFF',
    };

    //default actions for NPAV 
    const defaultNPAVActions = [
        { id: uuidv4(), actionName: 'planning preparation', hours: 16, assignedTo: ['CDP'] },
        { id: uuidv4(), actionName: 'meeting for planning validation with customer', hours: 4, assignedTo: ['CDP'] },
        { id: uuidv4(), actionName: 'creating plan in My Plans', hours: 8, assignedTo: ['CDP'] },
        { id: uuidv4(), actionName: 'participating in the planning preparation', hours: 4, assignedTo: ['PTM LOG', 'EX OUTI', 'PTM Q', 'PTM P', 'PTM LASER', 'PTM INJ', 'TECH D\'ESSAI', 'R&D', 'TECH LABO'] },
    ];
    
    // actions for CAAV 
    const defaultCAAVActions = [
        { id: uuidv4(), actionName: 'Invest building with P1', hours: 16, assignedTo: ['CDP'] },
        { id: uuidv4(), actionName: 'Invest building with P1', hours: 8, assignedTo: ['EX OUTI', 'PTM P'] },
        { id: uuidv4(), actionName: 'financial situation construction', hours: 4, assignedTo: ['CDP'] },
        { id: uuidv4(), actionName: 'PO sending', hours: 1, assignedTo: ['CDP'] },
        { id: uuidv4(), actionName: 'Request for IO definition', hours: 2, assignedTo: ['CDP'] },
        { id: uuidv4(), actionName: 'Split of activity', hours: 10, assignedTo: ['CDP'] },
    ];
    
    // Define default actions for the PRKF milestone
    const defaultPRKFActions = [
        { id: uuidv4(), actionName: 'Preparing the site presentation', hours: 20, assignedTo: ['CDP'] },
        { id: uuidv4(), actionName: 'Participating in the preparation and meeting', hours: 3, assignedTo: ['PTM LOG', 'EX OUTI', 'PTM Q', 'PTM P', 'PTM LASER', 'PTM INJ', 'R&D', 'TECH LABO'] },
    ];

    // All milestone IDs in a flat array, now including DFM
    const allMilestoneIds = [
        'NPAV', 'CAAV', 'PRKF', 'REQF', 'SOCO',
        '                   ', 'TOGO', 'AFV', 'IARV', 'DFM', 'DESF',
        'OTOP', 'SSSR', 'ISVA', 'SOPR', 'SOP',
        'PRCL'
    ];

    // Milestones structured for the grid layout
    const gridLayout = [
        ['NPAV', 'CAAV', 'PRKF', 'REQF', 'SOCO'],
        ['OFTO', 'TOGO', 'AFV', 'IARV', 'DFM'],
        ['DESF', 'OTOP', 'SSSR', 'ISVA', 'SOPR'],
        ['', '', '', 'PRCL', 'SOP'], // Updated row to position PRCL under ISVA and SOP under SOPR
    ];

    // Handler to navigate to the new project creation page and reset currentProject state
    const handleAddNewProjectClick = () => {
        setCurrentProject({
            id: null,
            projectId: '',
            projectNotes: '',
            projectItems: [],
            projectMilestones: {},
        });
        setView('newProject');
    };

    // Handler to create a new project from the form
    const handleCreateProject = (id) => {
        if (currentProject.projectId.length > 0 && currentProject.projectId.length <= 20) {
            // Initialize project milestones with default NPAV, CAAV, and PRKF actions and empty arrays for others
            const initialMilestones = {};
            allMilestoneIds.forEach(milestoneId => {
                if (milestoneId === 'NPAV') {
                    initialMilestones[milestoneId] = defaultNPAVActions;
                } else if (milestoneId === 'CAAV') {
                    initialMilestones[milestoneId] = defaultCAAVActions;
                } else if (milestoneId === 'PRKF') {
                    initialMilestones[milestoneId] = defaultPRKFActions;
                } else {
                    initialMilestones[milestoneId] = [];
                }
            });

            setCurrentProject(prev => ({
                ...prev,
                id: id,
                projectMilestones: initialMilestones,
            }));
            setView('projectSpecs');
        } else {
            // Placeholder for UI feedback instead of an alert
        }
    };

    // Handler for editing an item
    const handleEditItem = (item) => {
        setItemToEdit(item);
        setIsAddItemModalOpen(true);
    };

    // Handler to close the AddItemModal and reset the itemToEdit state
    const handleCloseAddItemModal = () => {
        setIsAddItemModalOpen(false);
        setItemToEdit(null);
    };

    // Handler to save an item, either a new one or an edited one
    const handleSaveItem = (itemSpecs) => {
        let updatedProjectItems;

        if (itemToEdit) {
            // Editing an existing item
            updatedProjectItems = currentProject.projectItems.map(item => item === itemToEdit ? itemSpecs : item);
        } else {
            // Adding a new item
            updatedProjectItems = [...currentProject.projectItems, itemSpecs];
        }

        // Update the 'PO sending' action in the 'CAAV' milestone
        const updatedMilestones = { ...currentProject.projectMilestones };
        const poSendingActionIndex = updatedMilestones.CAAV.findIndex(action => action.actionName === 'PO sending');

        if (poSendingActionIndex !== -1) {
            const updatedCAAVActions = [...updatedMilestones.CAAV];
            updatedCAAVActions[poSendingActionIndex] = {
                ...updatedCAAVActions[poSendingActionIndex],
                hours: updatedProjectItems.length, // 1 hour per item
            };
            updatedMilestones.CAAV = updatedCAAVActions;
        }

        setCurrentProject(prev => ({
            ...prev,
            projectItems: updatedProjectItems,
            projectMilestones: updatedMilestones,
        }));
        
        handleCloseAddItemModal();
    };

    // Function to save the project and navigate to the project's view
    const handleSaveAllProjectChanges = () => {
        // If it's a new project, add it to the list
        if (!projects.find(p => p.id === currentProject.id)) {
            setProjects(prevProjects => [...prevProjects, currentProject]);
        } else {
            // If it's an existing project, update it
            setProjects(prevProjects => prevProjects.map(proj => 
                proj.id === currentProject.id ? currentProject : proj
            ));
        }

        // Navigate to the project's new view
        setSelectedProjectForView(currentProject);
        setView('projectDetails');
    };

    // Handler to navigate back to the main dashboard
    const handleBackToDashboard = () => {
        setView('dashboard');
        setSelectedProjectForView(null);
        setSelectedMilestone(null);
        setSelectedAction(null);
        setIsMilestoneModalOpen(false);
        setIsActionModalOpen(false);
    };

    // Handler to view a specific project from the list on the main dashboard
    const handleViewProject = (project) => {
        setSelectedProjectForView(project);
        setCurrentProject(project); // Crucial for "Specifications" button to work
        setView('projectDetails');
    };
    
    // Handler to navigate to the project specifications editing page
    const handleEditSpecs = (project) => {
        setCurrentProject(project);
        setView('projectSpecs');
    };

    // Handler for saving an action's details
    const handleSaveActionDetails = (updatedAction) => {
        // Find the current project based on the view
        const targetProject = selectedProjectForView || currentProject;
        
        // Find the milestone actions array
        const updatedActions = targetProject.projectMilestones[selectedMilestone].map(action =>
            action.id === updatedAction.id ? updatedAction : action
        );

        // Create the new project state with the updated actions
        const updatedProject = {
            ...targetProject,
            projectMilestones: {
                ...targetProject.projectMilestones,
                [selectedMilestone]: updatedActions,
            },
        };

        // Update the main project list and the selected project view state
        setProjects(prevProjects => prevProjects.map(proj => 
                proj.id === updatedProject.id ? updatedProject : proj
            ));
        setSelectedProjectForView(updatedProject);

        // Update the selected action state to reflect the change
        setSelectedAction(updatedAction);
    };
    
    // Handler to add a new action
    const handleAddNewAction = (newAction) => {
        const targetProject = selectedProjectForView || currentProject;
        
        const updatedActions = [...targetProject.projectMilestones[selectedMilestone], {
            ...newAction,
            id: uuidv4(),
        }];
        
        const updatedProject = {
            ...targetProject,
            projectMilestones: {
                ...targetProject.projectMilestones,
                [selectedMilestone]: updatedActions,
            },
        };

        setProjects(prevProjects => prevProjects.map(proj => 
                proj.id === updatedProject.id ? updatedProject : proj
            ));
        setSelectedProjectForView(updatedProject);
    };

    // Handler to delete an action
    const handleDeleteAction = (actionIdToDelete) => {
        const targetProject = selectedProjectForView || currentProject;
        
        // Filter out the action to be deleted
        const updatedActions = targetProject.projectMilestones[selectedMilestone].filter(action => action.id !== actionIdToDelete);
        
        const updatedProject = {
            ...targetProject,
            projectMilestones: {
                ...targetProject.projectMilestones,
                [selectedMilestone]: updatedActions,
            },
        };

        // Update the main projects list
        setProjects(prevProjects => prevProjects.map(proj => 
                proj.id === updatedProject.id ? updatedProject : proj
            ));
        
        // Update the selected project view state and close the action modal if the deleted action was open
        setSelectedProjectForView(updatedProject);
        if (selectedAction && selectedAction.id === actionIdToDelete) {
            setSelectedAction(null);
            setIsActionModalOpen(false);
        }
    };
    
    // --- Reusable Milestone Grid Component ---
    const MilestoneGrid = ({ onMilestoneSelect }) => {
        const MilestoneBox = ({ id }) => {
            if (!id) {
                return <div className="w-full h-16"></div>;
            }

            return (
                <div
                    className="p-2 relative flex items-center justify-center rounded-lg shadow-md cursor-pointer transition-all duration-300 transform hover:scale-105"
                    style={{ backgroundColor: colors.gray, color: colors.darkBlue, height: '4rem' }}
                    onClick={() => onMilestoneSelect(id)}
                >
                    <div className="font-bold text-2xl">{id}</div>
                </div>
            );
        };

        return (
            <div className="flex flex-col items-center w-full">
                {gridLayout.map((row, rowIndex) => (
                    <div key={rowIndex} className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full mt-4">
                        {row.map((id, index) => (
                            <MilestoneBox key={index} id={id} />
                        ))}
                    </div>
                ))}
            </div>
        );
    };

    // Component for the main dashboard view
    const Dashboard = () => {
        return (
            <>
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 p-4 rounded-xl shadow-inner"
                    style={{ backgroundColor: '#F0F0F0' }}>
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <p className="text-lg font-semibold" style={{ color: colors.darkBlue }}>
                            Projects:
                        </p>
                        {projects.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {projects.map(project => (
                                    <div key={project.id} className="flex flex-col items-center gap-1 p-2 rounded-lg"
                                        style={{ backgroundColor: colors.darkBlue, color: colors.white }}>
                                        <span className="font-semibold">{project.projectId}</span>
                                        <div className="flex gap-2">
                                            <button
                                                className="px-2 py-1 rounded-full text-xs font-semibold transition-all duration-300 transform hover:scale-110"
                                                style={{ backgroundColor: colors.green, color: colors.darkBlue }}
                                                onClick={() => handleViewProject(project)}
                                            >
                                                View Project
                                            </button>
                                            <button
                                                className="px-2 py-1 rounded-full text-xs font-semibold transition-all duration-300 transform hover:scale-110"
                                                style={{ backgroundColor: colors.gray, color: colors.darkBlue }}
                                                onClick={() => handleEditSpecs(project)}
                                            >
                                                Edit Specs
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No projects yet.</p>
                        )}
                    </div>
                    <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                        <button
                            className="w-full md:w-auto px-6 py-2 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                            style={{ backgroundColor: colors.darkBlue }}
                        >
                            View All Projects
                        </button>
                        <button
                            className="w-full md:w-auto px-6 py-2 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                            style={{ backgroundColor: colors.darkBlue }}
                            onClick={handleAddNewProjectClick}
                        >
                            Add New Project
                        </button>
                    </div>
                </div>

                <MilestoneGrid onMilestoneSelect={() => {}} />

                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-8 p-4 rounded-xl shadow-inner"
                    style={{ backgroundColor: '#F0F0F0' }}>
                    <button
                        className="w-full md:w-auto px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                        style={{ backgroundColor: colors.green }}
                    >
                        Add New Milestone
                    </button>
                    <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                        <button
                            className="w-full md:w-auto px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                            style={{ backgroundColor: colors.darkBlue }}
                        >
                            Save Changes
                        </button>
                        <button
                            className="w-full md:w-auto px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                            style={{ backgroundColor: colors.darkBlue }}
                        >
                            Specifications
                        </button>
                    </div>
                </div>
            </>
        );
    };

    // Component for entering a new project ID
    const NewProjectForm = () => (
        <div className="flex flex-col items-center gap-6 p-8 rounded-xl shadow-inner"
            style={{ backgroundColor: '#F0F0F0' }}>
            <h2 className="text-2xl font-bold" style={{ color: colors.darkBlue }}>Create New Project</h2>
            <input
                autoFocus
                type="text"
                placeholder="Enter Project ID (max 20 characters)"
                value={currentProject.projectId}
                onChange={(e) => setCurrentProject(prev => ({ ...prev, projectId: e.target.value }))}
                maxLength={20}
                className="w-full max-w-sm px-4 py-2 rounded-lg border border-gray-300 focus:outline-none"
                style={{ color: colors.darkBlue }}
            />
            <button
                className="px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                style={{ backgroundColor: colors.darkBlue }}
                onClick={() => handleCreateProject(uuidv4())}
            >
                Create Project
            </button>
        </div>
    );

    // Component for configuring project specifications and items
    const ProjectSpecs = () => {
        const handleSaveNotes = (e) => {
            setCurrentProject(prev => ({ ...prev, projectNotes: e.target.value }));
        };

        return (
            <div className="flex flex-col gap-6 w-full">
                <div className="flex justify-start">
                    <button
                        className="px-4 py-2 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                        style={{ backgroundColor: colors.darkBlue }}
                        onClick={handleBackToDashboard}
                    >
                        &larr; Back to Dashboard
                    </button>
                </div>
                <h2 className="text-2xl font-bold" style={{ color: colors.darkBlue }}>
                    Project: {currentProject.projectId}
                </h2>
                
                <div className="p-4 rounded-xl shadow-inner flex flex-col gap-4"
                    style={{ backgroundColor: '#F0F0F0' }}>
                    <h3 className="text-lg font-semibold" style={{ color: colors.darkBlue }}>Notes</h3>
                    <textarea
                        className="w-full h-20 p-2 rounded-lg border border-gray-300 focus:outline-none"
                        style={{ color: colors.darkBlue }}
                        value={currentProject.projectNotes}
                        onChange={(e) => setCurrentProject(prev => ({ ...prev, projectNotes: e.target.value }))}
                        onBlur={handleSaveNotes}
                    />
                </div>

                <div className="flex justify-center my-4">
                    <button
                        className="px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                        style={{ backgroundColor: colors.darkBlue }}
                        onClick={() => {
                            setItemToEdit(null);
                            setIsAddItemModalOpen(true);
                        }}
                    >
                        Add New Item
                    </button>
                </div>

                {currentProject.projectItems.length > 0 && (
                    <div className="flex flex-col gap-4">
                        <h3 className="text-xl font-bold" style={{ color: colors.darkBlue }}>Project Items</h3>
                        {currentProject.projectItems.map((item, index) => (
                            <div key={index} className="p-4 rounded-xl shadow-md flex items-center justify-between"
                                style={{ backgroundColor: colors.gray, color: colors.darkBlue }}>
                                <p className="font-semibold">{item.name}</p>
                                <button
                                    className="px-4 py-1 rounded-lg font-semibold text-white transition-transform transform hover:scale-105"
                                    style={{ backgroundColor: colors.darkBlue }}
                                    onClick={() => handleEditItem(item)}
                                >
                                    Edit Item
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                
                <div className="flex justify-center mt-6">
                    <button
                        className="px-8 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                        style={{ backgroundColor: colors.green }}
                        onClick={handleSaveAllProjectChanges}
                    >
                        Save Changes
                    </button>
                </div>

                <AddItemModal
                    isOpen={isAddItemModalOpen}
                    onClose={handleCloseAddItemModal}
                    onSave={handleSaveItem}
                    colors={colors}
                    itemToEdit={itemToEdit}
                />
            </div>
        );
    };
    
    // Component to view a saved project's details with cascated modals
    const ProjectDetails = ({ project, onBack, onShowSpecs, onShowTotalHours }) => {
        const milestones = project.projectMilestones;

        // Handler to select a milestone and show its actions panel
        const handleMilestoneSelect = (milestoneId) => {
            setSelectedMilestone(milestoneId);
            setSelectedAction(null); // Reset selected action when a new milestone is clicked
            setIsMilestoneModalOpen(true); // Open the milestone actions modal
        };
        
        // Handler to select an action and show its details panel
        const handleActionSelect = (action) => {
            setSelectedAction(action);
            setIsActionModalOpen(true); // Open the action details modal
        };

        const milestoneActions = selectedMilestone ? milestones[selectedMilestone] || [] : [];
        
        return (
            <div className="flex flex-col gap-6 w-full">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold" style={{ color: colors.darkBlue }}>
                        Project: {project.projectId}
                    </h2>
                    <button
                        className="px-4 py-2 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                        style={{ backgroundColor: colors.darkBlue }}
                        onClick={onBack}
                    >
                        &larr; Back to Dashboard
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 mb-8">
                    <button
                        className="px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                        style={{ backgroundColor: colors.darkBlue }}
                        onClick={onShowSpecs}
                    >
                        Specifications
                    </button>
                    <button
                        className="px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                        style={{ backgroundColor: colors.darkBlue }}
                        onClick={onShowTotalHours}
                    >
                        Total Number of Hours
                    </button>
                </div>

                {/* Milestone Grid (always visible) */}
                <div className="flex-grow">
                    <MilestoneGrid onMilestoneSelect={handleMilestoneSelect} />
                </div>

                {/* Milestone Actions Panel Modal (conditionally rendered) */}
                {isMilestoneModalOpen && (
                    <MilestoneActionsModal
                        milestoneId={selectedMilestone}
                        actions={milestoneActions}
                        onActionSelect={handleActionSelect}
                        onAddNewAction={handleAddNewAction}
                        onDeleteAction={handleDeleteAction} // Pass the delete handler
                        selectedActionId={selectedAction ? selectedAction.id : null}
                        colors={colors}
                        onClose={() => setIsMilestoneModalOpen(false)}
                    />
                )}

                {/* Action Details Panel Modal (conditionally rendered) */}
                {isActionModalOpen && (
                    <ActionDetailsModal
                        action={selectedAction}
                        onSave={handleSaveActionDetails}
                        colors={colors}
                        onClose={() => setIsActionModalOpen(false)}
                    />
                )}
            </div>
        );
    };
    
    // --- Project Specs Modal ---
    const ProjectSpecsModal = ({ project, colors, onClose }) => {
        const getProcessText = (processes) => {
            return Object.keys(processes).map(processName => {
                const process = processes[processName];
                let details = processName;
                if (process.type) details += ` (Type: ${process.type})`;
                if (process.item) details += ` (Item: ${process.item})`;
                if (process.finish && process.finish.length > 0) details += ` (Finish: ${process.finish.join(', ')})`;
                if (process.jig) details += ` (Jig: ${process.jig})`;
                if (process.limits && process.limits.length > 0) details += ` (Limits: ${process.limits.join(', ')})`;
                if (process.layers && process.layers.length > 0) details += ` (Layers: ${process.layers.join(', ')})`;
                if (process.surface) details += ` (Surface: ${process.surface})`;
                return details;
            }).join(' | ');
        };

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                <div className="w-full max-w-2xl flex-shrink-0 p-6 rounded-2xl shadow-xl"
                     style={{ backgroundColor: colors.white, color: colors.darkBlue }}>
                    <div className="flex justify-end">
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                    </div>
                    <div className="mt-4 mb-6 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-2xl font-bold mb-4">Project Specifications: {project.projectId}</h3>
                        
                        <div className="bg-gray-100 p-4 rounded-xl mb-4">
                            <h4 className="text-lg font-semibold">Notes</h4>
                            <p className="mt-2 text-gray-700 whitespace-pre-wrap">{project.projectNotes || 'No notes available.'}</p>
                        </div>

                        {project.projectItems.length > 0 && (
                            <div className="bg-gray-100 p-4 rounded-xl">
                                <h4 className="text-lg font-semibold mb-2">Items</h4>
                                {project.projectItems.map((item, index) => (
                                    <div key={index} className="border-b last:border-b-0 py-2">
                                        <p className="font-bold">{item.name}</p>
                                        <p className="text-sm text-gray-600">
                                            Processes: {getProcessText(item.processes)}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Assembly Required: {item.assemblyRequired ? 'Yes' : 'No'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                        {!project.projectItems.length && (
                            <div className="bg-gray-100 p-4 rounded-xl">
                                <p className="text-gray-700">No items configured for this project.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    // --- Total Hours Modal ---
    const TotalHoursModal = ({ totalHours, colors, onClose }) => {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                <div className="w-full max-w-sm flex-shrink-0 p-6 rounded-2xl shadow-xl text-center"
                     style={{ backgroundColor: colors.white, color: colors.darkBlue }}>
                    <div className="flex justify-end">
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                    </div>
                    <div className="mt-4 mb-6">
                        <h3 className="text-xl font-bold">Total Project Hours:</h3>
                        <p className="text-5xl font-extrabold mt-2" style={{ color: colors.green }}>
                            {totalHours}
                        </p>
                    </div>
                </div>
            </div>
        );
    };

    // --- Milestone Actions Modal ---
    const MilestoneActionsModal = ({ milestoneId, actions, onActionSelect, onAddNewAction, onDeleteAction, selectedActionId, colors, onClose }) => {
        const [newActionInput, setNewActionInput] = useState({ actionName: '', hours: '', assignedTo: '' });
        const modalRef = useRef();

        // Effect to handle outside clicks
        useEffect(() => {
            const handleClickOutside = (event) => {
                if (modalRef.current && !modalRef.current.contains(event.target)) {
                    onClose();
                }
            };
            // Add event listener
            document.addEventListener("mousedown", handleClickOutside);
            // Cleanup function to remove event listener
            return () => {
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }, [onClose]);
        
        // Validation check
        const isNewActionValid = newActionInput.actionName && newActionInput.hours && newActionInput.assignedTo;
        
        const handleAddAction = () => {
            if (isNewActionValid) {
                onAddNewAction(newActionInput);
                setNewActionInput({ actionName: '', hours: '', assignedTo: '' });
            }
        };

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                <div ref={modalRef} className="w-full max-w-lg flex-shrink-0 p-6 rounded-2xl shadow-xl"
                     style={{ backgroundColor: colors.gray, color: colors.darkBlue }}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-2xl font-bold">Actions for {milestoneId}</h3>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                    </div>
                    <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
                        {actions.map(action => (
                            <div
                                key={action.id}
                                className={`p-3 rounded-lg cursor-pointer flex items-center justify-between transition-all duration-200 transform hover:scale-105 ${
                                    selectedActionId === action.id ? 'ring-2 ring-green-500 font-bold' : ''
                                }`}
                                style={{ backgroundColor: colors.white }}
                                onClick={() => onActionSelect(action)}
                            >
                                <span>{action.actionName}</span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation(); // Prevent the parent div's onClick from firing
                                        onDeleteAction(action.id);
                                    }}
                                    className="p-1 rounded-full hover:bg-red-200 transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                    
                    {/* New Action Form */}
                    <div className="mt-8 flex flex-col gap-4">
                        <h4 className="text-lg font-bold">Add New Action</h4>
                        <input
                            type="text"
                            placeholder="Action Name"
                            value={newActionInput.actionName}
                            onChange={(e) => setNewActionInput({...newActionInput, actionName: e.target.value})}
                            className="p-2 rounded-lg border border-gray-300"
                        />
                        <input
                            type="number"
                            placeholder="Hours"
                            value={newActionInput.hours}
                            onChange={(e) => setNewActionInput({...newActionInput, hours: parseInt(e.target.value) || ''})}
                            className="p-2 rounded-lg border border-gray-300"
                        />
                        <input
                            type="text"
                            placeholder="Assigned To (e.g., CDP, PTM)"
                            value={newActionInput.assignedTo}
                            onChange={(e) => setNewActionInput({...newActionInput, assignedTo: e.target.value})}
                            className="p-2 rounded-lg border border-gray-300"
                        />
                        <button
                            className={`px-4 py-2 rounded-lg font-semibold text-white transition-transform transform ${
                                isNewActionValid ? 'hover:scale-105' : 'cursor-not-allowed opacity-50'
                            }`}
                            style={{ backgroundColor: colors.darkBlue }}
                            onClick={handleAddAction}
                            disabled={!isNewActionValid}
                        >
                            Add Action
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // --- Action Details Modal ---
    const ActionDetailsModal = ({ action, onSave, colors, onClose }) => {
        const [localAction, setLocalAction] = useState(action);
        const modalRef = useRef();
        
        // Effect to handle outside clicks
        useEffect(() => {
            const handleClickOutside = (event) => {
                if (modalRef.current && !modalRef.current.contains(event.target)) {
                    onClose();
                }
            };
            // Add event listener
            document.addEventListener("mousedown", handleClickOutside);
            // Cleanup function to remove event listener
            return () => {
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }, [onClose]);

        // Update local state when a new action is selected
        useEffect(() => {
            setLocalAction(action);
        }, [action]);

        // Validation check
        const isValid = localAction.actionName && localAction.hours && localAction.assignedTo;

        const handleSave = () => {
            if (isValid) {
                onSave(localAction);
                onClose();
            }
        };

        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black bg-opacity-50">
                <div ref={modalRef} className="w-full max-w-lg flex-shrink-0 p-6 rounded-2xl shadow-xl"
                     style={{ backgroundColor: colors.gray, color: colors.darkBlue }}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-2xl font-bold">Edit Action</h3>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                    </div>
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col">
                            <label className="font-semibold">Action Name</label>
                            <input
                                type="text"
                                value={localAction.actionName}
                                onChange={(e) => setLocalAction({...localAction, actionName: e.target.value})}
                                className="p-2 rounded-lg border border-gray-300"
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="font-semibold">Hours</label>
                            <input
                                type="number"
                                value={localAction.hours}
                                onChange={(e) => setLocalAction({...localAction, hours: parseInt(e.target.value) || ''})}
                                className="p-2 rounded-lg border border-gray-300"
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="font-semibold">Assigned To (comma-separated)</label>
                            <input
                                type="text"
                                value={Array.isArray(localAction.assignedTo) ? localAction.assignedTo.join(', ') : localAction.assignedTo}
                                onChange={(e) => setLocalAction({...localAction, assignedTo: e.target.value.split(',').map(s => s.trim())})}
                                className="p-2 rounded-lg border border-gray-300"
                            />
                        </div>
                        <button
                            className={`px-6 py-3 rounded-lg font-semibold text-white transition-transform transform ${
                                isValid ? 'hover:scale-105' : 'cursor-not-allowed opacity-50'
                            }`}
                            style={{ backgroundColor: colors.green }}
                            onClick={handleSave}
                            disabled={!isValid}
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        );
    };
    
    // --- Modal for adding and configuring an item ---
    const AddItemModal = ({ isOpen, onClose, onSave, colors, itemToEdit }) => {
        const [itemName, setItemName] = useState('');
        const [processes, setProcesses] = useState({
            injection: { checked: false, type: '', item: '', finish: [], customOptions: { type: '', item: '', finish: '' } },
            tampographie: { checked: false },
            peinture: { checked: false, jig: '', limits: [], layers: [], customOptions: { jig: '', limits: '', layers: '' } },
            laser: { checked: false, surface: '', customOptions: { surface: '' } },
        });
        const [isAssemblyRequired, setIsAssemblyRequired] = useState(false);
        const [activeProcess, setActiveProcess] = useState(null);

        const initialOptions = {
            injectionType: ['1K', '2K', 'overmolding'],
            itemType: ['SWS', 'Cockpit'],
            finishType: ['high gloss', 'matte'],
            jigType: ['jig is mandatory', 'jig is not mandatory'],
            paintLimits: ['limits defined', 'limits not defined'],
            layers: ['1 layer', '2 layers', '3 layers'],
            surfaceType: ['simple', 'complex'],
        };

        const [options, setOptions] = useState(initialOptions);

        useEffect(() => {
            if (itemToEdit) {
                setItemName(itemToEdit.name);
                setProcesses(prev => ({
                    ...prev,
                    ...Object.keys(prev).reduce((acc, processName) => {
                        acc[processName] = {
                            ...prev[processName],
                            checked: !!itemToEdit.processes[processName],
                            ...itemToEdit.processes[processName],
                        };
                        return acc;
                    }, {})
                }));
                setIsAssemblyRequired(itemToEdit.assemblyRequired);
                setActiveProcess(null);
            } else {
                setItemName('');
                setProcesses({
                    injection: { checked: false, type: '', item: '', finish: [], customOptions: { type: '', item: '', finish: '' } },
                    tampographie: { checked: false },
                    peinture: { checked: false, jig: '', limits: [], layers: [], customOptions: { jig: '', limits: '', layers: '' } },
                    laser: { checked: false, surface: '', customOptions: { surface: '' } },
                });
                setIsAssemblyRequired(false);
                setActiveProcess(null);
            }
        }, [itemToEdit]);

        if (!isOpen) return null;
        
        const handleProcessBoxClick = (processName) => {
            setActiveProcess(activeProcess === processName ? null : processName);
        };

        const handleProcessCheckboxChange = (processName) => {
            setProcesses(prev => ({
                ...prev,
                [processName]: {
                    ...prev[processName],
                    checked: !prev[processName].checked,
                },
            }));
        };

        const handleOptionChange = (process, optionName, value) => {
            setProcesses(prev => ({
                ...prev,
                [process]: {
                    ...prev[process],
                    [optionName]: value,
                },
            }));
        };
        
        const handleAddOption = (optionListKey, value) => {
            if (value && !options[optionListKey].includes(value)) {
                setOptions(prevOptions => ({
                    ...prevOptions,
                    [optionListKey]: [...prevOptions[optionListKey], value],
                }));
            }
        };

        const handleDeleteOption = (optionListKey, value) => {
            setOptions(prevOptions => ({
                    ...prevOptions,
                    [optionListKey]: prevOptions[optionListKey].filter(opt => opt !== value),
                }));
            };

        const handleSubmit = () => {
            const selectedProcesses = {};
            
            if (processes.injection.checked) {
                selectedProcesses.injection = {
                    type: processes.injection.type,
                    item: processes.injection.item,
                    finish: processes.injection.finish,
                };
            }
            if (processes.tampographie.checked) {
                selectedProcesses.tampographie = {};
            }
            if (processes.peinture.checked) {
                selectedProcesses.peinture = {
                    jig: processes.peinture.jig,
                    limits: processes.peinture.limits,
                    layers: processes.peinture.layers,
                };
            }
            if (processes.laser.checked) {
                selectedProcesses.laser = {
                    surface: processes.laser.surface,
                };
            }
            
            onSave({
                name: itemName,
                processes: selectedProcesses,
                assemblyRequired: isAssemblyRequired,
            });
        };

        const processBoxStyle = (isChecked) => ({
            backgroundColor: isChecked ? colors.green : colors.gray,
            color: colors.darkBlue,
            boxShadow: isChecked ? `0 0 10px ${colors.green}` : 'none',
            transform: isChecked ? 'scale(1.05)' : 'scale(1)',
            transition: 'all 0.2s ease-in-out',
        });
        
        const renderOptionList = (processName, optionType, label, optionListKey, isMultiple = false) => (
            <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm font-semibold">{label}</label>
                <select
                    value={isMultiple ? processes[processName][optionType] : processes[processName][optionType]}
                    className={`w-full p-2 rounded-lg border border-gray-300 ${isMultiple ? 'h-20 overflow-y-auto' : ''}`}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                        if (isMultiple) {
                            const selectedValues = Array.from(e.target.selectedOptions, option => option.value);
                            handleOptionChange(processName, optionType, selectedValues);
                        } else {
                            handleOptionChange(processName, optionType, e.target.value);
                        }
                    }}
                >
                    <option value="">Select an option</option>
                    {options[optionListKey].map(option => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                </select>
                <div className="flex items-center gap-2 mt-2">
                    <input
                        type="text"
                        placeholder={`Add new ${label.toLowerCase()}`}
                        value={processes[processName].customOptions[optionType]}
                        onChange={(e) => setProcesses(prev => ({
                            ...prev,
                            [processName]: {
                                ...prev[processName],
                                customOptions: {
                                    ...prev[processName].customOptions,
                                    [optionType]: e.target.value
                                }
                            }
                        }))}
                        className="p-2 rounded-lg border border-gray-300 w-full"
                        onClick={(e) => e.stopPropagation()}
                    />
                    <button
                        className="p-2 rounded-lg font-semibold text-white"
                        style={{ backgroundColor: colors.darkBlue }}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleAddOption(optionListKey, processes[processName].customOptions[optionType]);
                            setProcesses(prev => ({
                                ...prev,
                                [processName]: {
                                    ...prev[processName],
                                    customOptions: { ...prev[processName].customOptions, [optionType]: '' }
                                }
                            }));
                        }}
                    >
                        +
                    </button>
                </div>
            </div>
        );

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 overflow-y-auto">
                <div className="w-full max-w-4xl p-8 rounded-2xl shadow-xl flex flex-col"
                     style={{ backgroundColor: colors.white, color: colors.darkBlue }}>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">
                            {itemToEdit ? 'Edit Item' : 'Add New Item'}
                        </h2>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">Item Name</label>
                        <input
                            type="text"
                            value={itemName}
                            onChange={(e) => setItemName(e.target.value)}
                            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2"
                        />
                    </div>

                    <div className="flex items-center mb-6">
                        <input
                            type="checkbox"
                            id="assemblyRequired"
                            checked={isAssemblyRequired}
                            onChange={(e) => setIsAssemblyRequired(e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="assemblyRequired" className="ml-2 block text-sm font-medium text-gray-700">
                            Assembly Required
                        </label>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 flex-grow">
                        {/* Process Checkboxes Panel */}
                        <div className="flex-1 p-4 rounded-xl shadow-inner" style={{ backgroundColor: '#F0F0F0' }}>
                            <h3 className="text-xl font-bold mb-4">Processes</h3>
                            <div className="flex flex-col gap-4">
                                {Object.keys(processes).map(processName => (
                                    <div
                                        key={processName}
                                        className={`p-4 rounded-lg flex items-center justify-between cursor-pointer`}
                                        style={processBoxStyle(processes[processName].checked)}
                                        onClick={() => handleProcessBoxClick(processName)}
                                    >
                                        <label className="text-sm font-semibold cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={processes[processName].checked}
                                                onChange={() => handleProcessCheckboxChange(processName)}
                                                className="mr-2"
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                            {processName.charAt(0).toUpperCase() + processName.slice(1)}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Configuration Panel */}
                        <div className="flex-1 p-4 rounded-xl shadow-inner overflow-y-auto" style={{ backgroundColor: '#F0F0F0' }}>
                            <h3 className="text-xl font-bold mb-4">Configuration</h3>
                            {activeProcess ? (
                                <div className="flex flex-col gap-4">
                                    <h4 className="text-lg font-semibold">{activeProcess.charAt(0).toUpperCase() + activeProcess.slice(1)} Details</h4>
                                    {activeProcess === 'injection' && (
                                        <>
                                            {renderOptionList('injection', 'type', 'Type', 'injectionType')}
                                            {renderOptionList('injection', 'item', 'Item', 'itemType')}
                                            {renderOptionList('injection', 'finish', 'Finish', 'finishType', true)}
                                        </>
                                    )}
                                    {activeProcess === 'tampographie' && (
                                        <p>No configuration required for Tampographie.</p>
                                    )}
                                    {activeProcess === 'peinture' && (
                                        <>
                                            {renderOptionList('peinture', 'jig', 'Jig', 'jigType')}
                                            {renderOptionList('peinture', 'limits', 'Limits', 'paintLimits', true)}
                                            {renderOptionList('peinture', 'layers', 'Layers', 'layers', true)}
                                        </>
                                    )}
                                    {activeProcess === 'laser' && (
                                        renderOptionList('laser', 'surface', 'Surface', 'surfaceType')
                                    )}
                                </div>
                            ) : (
                                <p className="text-gray-500">Select a process to configure its details.</p>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end mt-6">
                        <button
                            className="px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-transform transform hover:scale-105"
                            style={{ backgroundColor: colors.green }}
                            onClick={handleSubmit}
                        >
                            Save Item
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // Main render function based on the current view state
    const renderView = () => {
        switch (view) {
            case 'dashboard':
                return <Dashboard />;
            case 'newProject':
                return <NewProjectForm />;
            case 'projectSpecs':
                return <ProjectSpecs />;
            case 'projectDetails':
                return (
                    <ProjectDetails
                        project={selectedProjectForView}
                        onBack={handleBackToDashboard}
                        onShowSpecs={() => setIsSpecsModalOpen(true)}
                        onShowTotalHours={() => {
                            const hours = Object.values(selectedProjectForView.projectMilestones).flat().reduce((sum, action) => sum + action.hours, 0);
                            setTotalHours(hours);
                            setIsTotalHoursModalOpen(true);
                        }}
                    />
                );
            default:
                return <Dashboard />;
        }
    };

    return (
        <div className="relative min-h-screen p-8" style={{ backgroundColor: colors.white }}>
            <div className="max-w-7xl mx-auto font-sans">
                {renderView()}
            </div>
            {isTotalHoursModalOpen && (
                <TotalHoursModal totalHours={totalHours} colors={colors} onClose={() => setIsTotalHoursModalOpen(false)} />
            )}
            {isSpecsModalOpen && (
                <ProjectSpecsModal project={selectedProjectForView} colors={colors} onClose={() => setIsSpecsModalOpen(false)} />
            )}
        </div>
    );
};

export default App;
